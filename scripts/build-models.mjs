/**
 * Builds the web copies of the 3D devices from the Sketchfab sources in design/models/ (git-ignored).
 *
 *   npm run build:models
 *
 * Strips brand marks and the stock wallpapers (the page puts a case video on the screens),
 * shrinks textures to WebP and compresses meshes with meshopt. Output: public/models/*.glb
 *
 * Credits (see the site footer):
 * - "MacBook Ultra Concept" by Ranguel, CC-BY-4.0
 *   https://sketchfab.com/3d-models/macbook-ultra-concept-5e69cb60df5943cb9f45b7285faa179d
 * - "Apple iPhone 18 Pro Max Black 2026" by extraakash, Sketchfab Standard licence
 *   https://sketchfab.com/3d-models/apple-iphone-18-pro-max-black-2026-8fd804a9b0ea49249de3f1e0450fbc9c
 */
import { NodeIO } from "@gltf-transform/core"
import { ALL_EXTENSIONS } from "@gltf-transform/extensions"
import { dedup, meshopt, prune, textureCompress, weld } from "@gltf-transform/functions"
import { MeshoptEncoder } from "meshoptimizer"
import { mkdirSync, statSync } from "node:fs"
import sharp from "sharp"

const MODELS = [
  {
    src: "design/models/macbook_ultra_concept/scene.gltf",
    out: "public/models/laptop.glb",
    // Apple_logo, the stock wallpaper, and the screen glass the video plane replaces.
    remove: ["Object_18", "Object_16", "Object_19"],
  },
  {
    src: "design/models/apple_iphone_18_pro_max_black_2026/scene.gltf",
    out: "public/models/phone.glb",
    // Back logo and the stock lock-screen.
    remove: ["Back_Logo_34", "Front_Screen_28"],
  },
]

await MeshoptEncoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder })
mkdirSync("public/models", { recursive: true })

for (const model of MODELS) {
  const doc = await io.read(model.src)
  for (const node of doc.getRoot().listNodes()) {
    if (!model.remove.includes(node.getName())) continue
    node.listChildren().forEach((c) => c.dispose())
    node.dispose()
  }
  await doc.transform(
    prune(),
    dedup(),
    weld(),
    // Normal maps carry fine grain that is invisible at the size the devices appear: half resolution.
    textureCompress({ encoder: sharp, targetFormat: "webp", slots: /^normalTexture$/, resize: [512, 512], quality: 85 }),
    textureCompress({ encoder: sharp, targetFormat: "webp", slots: /^(?!normalTexture$)/, resize: [1024, 1024], quality: 85 }),
    meshopt({ encoder: MeshoptEncoder, level: "medium" }),
  )
  await io.write(model.out, doc)
  console.log(`✓ ${model.out} ${(statSync(model.out).size / 1024 / 1024).toFixed(2)} MB`)
}
