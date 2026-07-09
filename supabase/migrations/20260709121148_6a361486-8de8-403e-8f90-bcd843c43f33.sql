
CREATE POLICY "Anyone can view active products"
  ON public.products FOR SELECT TO anon
  USING (is_active);

CREATE POLICY "Anyone can view categories"
  ON public.categories FOR SELECT TO anon
  USING (true);

CREATE POLICY "Anyone can view product images"
  ON public.product_images FOR SELECT TO anon
  USING (true);

GRANT SELECT ON public.products TO anon;
GRANT SELECT ON public.categories TO anon;
GRANT SELECT ON public.product_images TO anon;

CREATE POLICY "Authenticated can view active products"
  ON public.products FOR SELECT TO authenticated
  USING (is_active);

CREATE POLICY "Authenticated can view categories"
  ON public.categories FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Authenticated can view product images"
  ON public.product_images FOR SELECT TO authenticated
  USING (true);
