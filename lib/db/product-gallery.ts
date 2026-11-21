import { createAdminClient } from '@/lib/supabase/admin'

const BUCKET = 'product-images'

export function productImageUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`
}

/**
 * Every view of a product, cover first.
 *
 * Extra angles live in `<productId>/gallery/` in storage and show in file-name
 * order, so adding a view later is just uploading a file there. The cover
 * (`image_path`) is its own file, so replacing it from the edit form never
 * deletes a gallery view.
 */
export async function getProductGallery(
  productId: string,
  imagePath: string | null
): Promise<string[]> {
  const urls = imagePath ? [productImageUrl(imagePath)] : []

  const { data, error } = await createAdminClient()
    .storage.from(BUCKET)
    .list(`${productId}/gallery`, { sortBy: { column: 'name', order: 'asc' } })

  if (error || !data) return urls

  for (const file of data) {
    // Storage lists a placeholder entry for empty folders; skip anything that isn't an image.
    if (!/\.(jpe?g|png|webp)$/i.test(file.name)) continue
    urls.push(productImageUrl(`${productId}/gallery/${file.name}`))
  }
  return urls
}
