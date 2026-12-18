import { InputData, jsonInputForTargetLanguage, quicktype } from "quicktype-core"
import { Yaml } from "./modules/yaml-tools.ts"

const inputPath = "../config/clash.yaml"
const outputPath = "./@types/clash-config.d.ts"

const yaml = new Yaml(inputPath, outputPath)
await yaml.load()

console.log(yaml.inputFilePath)

const input = jsonInputForTargetLanguage("typescript")
await input.addSource({
  name: "DefaultConfig",
  samples: [JSON.stringify(yaml.doc)],
})

const inputData = new InputData()
inputData.addInput(input)

const result = await quicktype({
  inputData,
  lang: "typescript",
  rendererOptions: { "just-types": true },
})

await yaml.save(result.lines.join("\n"))

// nub -e "const { parse } = await import('yaml'); const { readFile } = await import('node:fs/promises'); console.log(JSON.stringify(parse(await readFile('config/clash.yaml', 'utf8'))))" | nubx quicktype -l ts -o clashconfig.ts -t ClashConfig
