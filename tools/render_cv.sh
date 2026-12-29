#!/bin/sh
# Regenerates the CV page images shown on the site. Run it after replacing the PDF (macOS, needs cwebp).
set -e
cd "$(dirname "$0")/.."
TMP=$(mktemp -d)
cat > "$TMP/render.swift" <<'S'
import PDFKit
import AppKit
let doc = PDFDocument(url: URL(fileURLWithPath: CommandLine.arguments[1]))!
for i in 0..<doc.pageCount {
  let page = doc.page(at: i)!
  let box = page.bounds(for: .mediaBox)
  let k = 1500 / box.width
  let w = Int(box.width * k), h = Int(box.height * k)
  let ctx = CGContext(data: nil, width: w, height: h, bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  ctx.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1))
  ctx.fill(CGRect(x: 0, y: 0, width: w, height: h))
  ctx.scaleBy(x: k, y: k)
  page.draw(with: .mediaBox, to: ctx)
  let png = NSBitmapImageRep(cgImage: ctx.makeImage()!).representation(using: .png, properties: [:])!
  try! png.write(to: URL(fileURLWithPath: "\(CommandLine.arguments[2])/cv-\(i + 1).png"))
}
S
swift "$TMP/render.swift" assets/Oscar_Zambrano_CV.pdf "$TMP"
for f in "$TMP"/cv-*.png; do cwebp -quiet -q 84 "$f" -o "assets/$(basename "$f" .png).webp"; done
rm -r "$TMP"
ls -l assets/cv-*.webp
