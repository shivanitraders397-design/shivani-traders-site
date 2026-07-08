import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

/**
 * Renders an image whose src may be a direct URL (CDN / absolute path)
 * or a path inside the private product-images bucket (resolved via signed URL).
 */
export function StorageImage({
  src,
  alt,
  className,
  ...rest
}: { src: string; alt: string } & Omit<
  React.ImgHTMLAttributes<HTMLImageElement>,
  "src" | "alt"
>) {
  const isDirect = src.startsWith("/") || src.startsWith("http");
  const { data: signedUrl } = useQuery({
    queryKey: ["signed-image", src],
    enabled: !!src && !isDirect,
    staleTime: 1000 * 60 * 50,
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from("product-images")
        .createSignedUrl(src, 60 * 60);
      if (error) throw error;
      return data.signedUrl;
    },
  });

  const finalSrc = isDirect ? src : signedUrl;

  if (!src) {
    return <div className={cn("bg-muted", className)} aria-hidden />;
  }
  if (!finalSrc) {
    return <div className={cn("animate-pulse bg-muted", className)} aria-hidden />;
  }
  return <img src={finalSrc} alt={alt} className={className} {...rest} />;
}
