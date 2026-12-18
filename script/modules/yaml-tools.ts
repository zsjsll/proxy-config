import { readFile, writeFile } from "node:fs/promises"
import { basename, dirname, extname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { inspect } from "node:util"
import { parse, stringify } from "yaml"

export class Yaml {
  private _fileName: string
  inputFilePath: string
  outputFilePath: string
  private _doc: object | undefined = undefined

  constructor(inputPath: string, outputPath: string) {
    const hasFileName = extname(outputPath).startsWith(".")
    this._fileName = hasFileName ? basename(outputPath) : basename(inputPath)
    this.inputFilePath = Yaml.getFilePath(inputPath)
    this.outputFilePath = hasFileName ? Yaml.getFilePath(outputPath) : Yaml.getFilePath(outputPath, this._fileName)
  }

  static getFilePath(...path: string[]) {
    const entry = process.argv[1] ? resolve(process.argv[1]) : fileURLToPath(import.meta.url)
    return resolve(dirname(entry), ...path)
  }

  get fileName(): string {
    return this._fileName
  }

  get doc() {
    return this._doc
  }

  async load(): Promise<Readonly<{ fileName: string; doc: object }>> {
    this._doc = parse(await readFile(this.inputFilePath, "utf8"), { merge: true, maxAliasCount: -1 }) as object
    // this._doc = parse(await readFile(this.inputFilePath, "utf8")) as object
    return { fileName: this._fileName, doc: this._doc }
  }

  async save(doc?: string, format = true) {
    const suffix = extname(this.outputFilePath).toLowerCase()
    if (doc) {
      await writeFile(this.outputFilePath, doc)
    }
    const space = format ? 2 : 0

    if (new Set([".yml", ".yaml"]).has(suffix)) {
      await writeFile(this.outputFilePath, stringify(this._doc, undefined, space))
    }
    console.log(`💾 save to: ${[this.outputFilePath]}`)
  }

  search(paths: string[]) {
    if (this._doc === undefined) throw new ReferenceError("❌ The object cannot be read and the load() function has not been run ?")
    const results: NodeHandle[] = []

    let previousResultsLength = results.length
    for (const [pathIndex, pathValue] of paths.entries()) {
      const keys = pathValue.split(".")
      const queue: Queue[] = [{ key: undefined, level: 0, node: this._doc, parent: undefined }]

      for (const { node, parent, key, level } of queue) {
        if (level === keys.length && parent !== undefined && key !== undefined) {
          results.push({ key, parent, value: node })
          continue
        }
        if (node === undefined || node === null || typeof node !== "object") continue

        // 获取当前层级的路径键名
        const currentKey = keys[level]
        const nextLevel = level + 1
        if (currentKey === "*") {
          // 通配符：将所有子节点加入队列
          const entries = Array.isArray(node) ? node.map((v, i) => ({ k: i, v })) : Object.entries(node).map(([k, v]) => ({ k, v }))
          for (const entry of entries) {
            queue.push({ node: entry.v, parent: node, key: entry.k, level: nextLevel })
          }
        } else if (currentKey !== undefined && !Array.isArray(node) && Object.hasOwn(node, currentKey)) {
          // 普通键：将指定子节点加入队列
          queue.push({ node: node[currentKey], parent: node, key: currentKey, level: nextLevel })
        }
      }
      const nowResultsLength = results.length
      if (previousResultsLength === nowResultsLength) {
        throw new Error(`❌ No node was found, in params path:
           ${inspect(paths)}
           -> ${inspect(paths.at(pathIndex))}
           -> ${inspect(keys[queue.at(-1)!.level])} 👈
           spell error ?`)
      }
      previousResultsLength = nowResultsLength
    }
    return results
  }

  delete(nodes: NodeHandle[]) {
    nodes.forEach((node) => {
      Reflect.deleteProperty(node.parent, node.key)
    })
  }

  change(nodes: NodeHandle[], setValue: any | ((val: any) => any)) {
    nodes.forEach((node) => {
      node.parent[node.key] = typeof setValue === "function" ? setValue(node.value) : setValue
    })
  }

  add(nodes: NodeHandle[], addNodes: AddNode[] | ((val: any) => AddNode[])) {
    nodes.forEach((node) => {
      const newNodes = typeof addNodes === "function" ? addNodes(node.value) : addNodes
      newNodes.forEach((newNode) => {
        node.parent[newNode.key] = newNode.value
      })
    })
  }
}

interface NodeHandle {
  value: any
  parent: any
  key: string | number
}

interface Queue {
  node: any
  parent: any
  key: string | number | undefined
  level: number
}

export interface AddNode {
  key: string | number
  value: any
}

if (import.meta.main) {
  const a = Yaml.getFilePath("../../config")
  console.log(a)

  const yaml = new Yaml("../../config/clash.yaml", "../../dist")
  await yaml.load()

  yaml.save()
}
