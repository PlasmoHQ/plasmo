import assert from "node:assert/strict"
import { test } from "node:test"
import sourceMapModule from "@parcel/source-map"

import optimizerModule from "../dist/index.js"

const SourceMap = sourceMapModule.default
const { optimize } = optimizerModule.default[Symbol.for("parcel-plugin-config")]

test("the embedded source map follows the encapsulated JavaScript", async () => {
  const projectRoot = process.cwd()
  const code = 'console.log("content script")'
  const map = new SourceMap(projectRoot)
  map.addVLQMap({
    mappings: "AAAA",
    names: [],
    sources: ["content.ts"],
    sourcesContent: [code]
  })

  const getSourceMapReference = (sourceMap) =>
    sourceMap.stringify({ format: "inline", inlineSources: true })
  const contents = `${code}\n//# sourceMappingURL=${await getSourceMapReference(map)}\n`

  const result = await optimize({
    bundle: { env: { sourceMap: { inline: true } } },
    contents,
    getSourceMapReference,
    map,
    options: { projectRoot }
  })

  const [, encodedMap] = result.contents.match(
    /\/\/# sourceMappingURL=data:.*;base64,([^\s]+)/
  )
  const embeddedMap = new SourceMap(projectRoot)
  embeddedMap.addVLQMap(JSON.parse(Buffer.from(encodedMap, "base64")))

  const line = result.contents.split("\n").indexOf(code) + 1
  const mapping = embeddedMap.findClosestMapping(line, 0)
  assert.equal(mapping?.generated.line, line)
  assert.equal(mapping.original.line, 1)
})
