CREATE TABLE public.generated_images (
    id uuid DEFAULT gen_random_uuid() NOT NULL PRIMARY KEY,
    user_id uuid REFERENCES public.profiles ON DELETE CASCADE NOT NULL,
    image_url text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    -- Add columns to store generation parameters for regeneration feature
    model_config jsonb,
    scene_config jsonb,
    wardrobe_config jsonb
);

ALTER TABLE public.generated_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own generated images." ON public.generated_images FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own generated images." ON public.generated_images FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own generated images." ON public.generated_images FOR DELETE USING (auth.uid() = user_id);
