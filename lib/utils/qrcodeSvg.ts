/**
 * Générateur QR Code ISO/IEC 18004 pur TypeScript (Mode Octet UTF-8, Niveau ECC L, Versions 1 à 9).
 * 100 % autonome et hors-ligne pour générer un SVG vectoriel net sur mobile, affiche et carte de visite.
 */

type VersionSpec = {
  version: number
  totalCodewords: number
  ecCodewordsPerBlock: number
  numBlocks: number
  alignCoords: number[]
}

const VERSION_SPECS_L: VersionSpec[] = [
  { version: 1, totalCodewords: 26, ecCodewordsPerBlock: 7, numBlocks: 1, alignCoords: [] },
  { version: 2, totalCodewords: 44, ecCodewordsPerBlock: 10, numBlocks: 1, alignCoords: [6, 18] },
  { version: 3, totalCodewords: 70, ecCodewordsPerBlock: 15, numBlocks: 1, alignCoords: [6, 22] },
  { version: 4, totalCodewords: 100, ecCodewordsPerBlock: 20, numBlocks: 1, alignCoords: [6, 26] },
  { version: 5, totalCodewords: 134, ecCodewordsPerBlock: 26, numBlocks: 1, alignCoords: [6, 30] },
  { version: 6, totalCodewords: 172, ecCodewordsPerBlock: 18, numBlocks: 2, alignCoords: [6, 34] },
  { version: 7, totalCodewords: 196, ecCodewordsPerBlock: 20, numBlocks: 2, alignCoords: [6, 22, 38] },
  { version: 8, totalCodewords: 242, ecCodewordsPerBlock: 24, numBlocks: 2, alignCoords: [6, 24, 42] },
  { version: 9, totalCodewords: 292, ecCodewordsPerBlock: 30, numBlocks: 2, alignCoords: [6, 26, 46] },
]

function gfMul(x: number, y: number): number {
  let z = 0
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d)
    z ^= ((y >>> i) & 1) * x
  }
  return z
}

function reedSolomonComputeDivisor(degree: number): Uint8Array {
  const result = new Uint8Array(degree)
  result[degree - 1] = 1
  let root = 1
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMul(result[j], root)
      if (j + 1 < degree) {
        result[j] ^= result[j + 1]
      }
    }
    root = gfMul(root, 0x02)
  }
  return result
}

function reedSolomonComputeRemainder(data: Uint8Array, divisor: Uint8Array): Uint8Array {
  const result = new Uint8Array(divisor.length)
  for (let k = 0; k < data.length; k++) {
    const b = data[k]
    const factor = b ^ result[0]
    result.copyWithin(0, 1)
    result[divisor.length - 1] = 0
    for (let i = 0; i < divisor.length; i++) {
      result[i] ^= gfMul(divisor[i], factor)
    }
  }
  return result
}

export function encodeQrMatrix(text: string): boolean[][] {
  const utf8 = new TextEncoder().encode(text)

  const spec = VERSION_SPECS_L.find((s) => {
    const dataCapacityBytes = s.totalCodewords - s.ecCodewordsPerBlock * s.numBlocks
    const headerBytes = s.version <= 9 ? 2 : 3 // 4 bits mode + 8 bits len + 4 bits terminator = 16 bits = 2 bytes
    return utf8.length + headerBytes <= dataCapacityBytes
  })

  if (!spec) {
    throw new Error('URL trop longue pour le générateur QR Code local.')
  }

  const { version, totalCodewords, ecCodewordsPerBlock, numBlocks, alignCoords } = spec
  const dataCodewordsTotal = totalCodewords - ecCodewordsPerBlock * numBlocks

  // 1. Construction du flux de bits (Mode Byte = 0100)
  const bits: number[] = []
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1)
    }
  }

  pushBits(0b0100, 4)
  pushBits(utf8.length, 8)
  for (let k = 0; k < utf8.length; k++) {
    pushBits(utf8[k], 8)
  }

  const capacityBits = dataCodewordsTotal * 8
  pushBits(0, Math.min(4, capacityBits - bits.length))
  while (bits.length % 8 !== 0) {
    bits.push(0)
  }

  const dataBytes = new Uint8Array(dataCodewordsTotal)
  for (let i = 0; i < bits.length / 8; i++) {
    let b = 0
    for (let j = 0; j < 8; j++) {
      b = (b << 1) | bits[i * 8 + j]
    }
    dataBytes[i] = b
  }

  let padToggle = true
  for (let i = bits.length / 8; i < dataCodewordsTotal; i++) {
    dataBytes[i] = padToggle ? 0xec : 0x11
    padToggle = !padToggle
  }

  // 2. Découpage en blocs et ajout Reed-Solomon + entrelacement
  const divisor = reedSolomonComputeDivisor(ecCodewordsPerBlock)
  const numShortBlocks = numBlocks - (dataCodewordsTotal % numBlocks)
  const shortBlockDataLen = Math.floor(dataCodewordsTotal / numBlocks)

  const dataBlocks: Uint8Array[] = []
  const ecBlocks: Uint8Array[] = []
  let offset = 0

  for (let i = 0; i < numBlocks; i++) {
    const datLen = shortBlockDataLen + (i < numShortBlocks ? 0 : 1)
    const dat = dataBytes.subarray(offset, offset + datLen)
    offset += datLen
    dataBlocks.push(dat)
    ecBlocks.push(reedSolomonComputeRemainder(dat, divisor))
  }

  const allCodewords: number[] = []
  const maxDataLen = shortBlockDataLen + (numShortBlocks === numBlocks ? 0 : 1)
  for (let i = 0; i < maxDataLen; i++) {
    for (let j = 0; j < numBlocks; j++) {
      if (i < dataBlocks[j].length) {
        allCodewords.push(dataBlocks[j][i])
      }
    }
  }
  for (let i = 0; i < ecCodewordsPerBlock; i++) {
    for (let j = 0; j < numBlocks; j++) {
      allCodewords.push(ecBlocks[j][i])
    }
  }

  // 3. Initialisation de la grille
  const size = version * 4 + 17
  const modules: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false))
  const isFunction: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false))

  const setFunction = (r: number, c: number, dark: boolean) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      modules[r][c] = dark
      isFunction[r][c] = true
    }
  }

  // Timing patterns
  for (let i = 0; i < size; i++) {
    setFunction(6, i, i % 2 === 0)
    setFunction(i, 6, i % 2 === 0)
  }

  // Finder patterns (3 coins + séparateurs blancs)
  const drawFinder = (centerR: number, centerC: number) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy))
        const r = centerR + dy
        const c = centerC + dx
        if (r >= 0 && r < size && c >= 0 && c < size) {
          setFunction(r, c, dist !== 2 && dist !== 4)
        }
      }
    }
  }
  drawFinder(3, 3)
  drawFinder(3, size - 4)
  drawFinder(size - 4, 3)

  // Alignment patterns
  for (let i = 0; i < alignCoords.length; i++) {
    for (let j = 0; j < alignCoords.length; j++) {
      if (
        (i === 0 && j === 0) ||
        (i === 0 && j === alignCoords.length - 1) ||
        (i === alignCoords.length - 1 && j === 0)
      ) {
        continue
      }
      const cr = alignCoords[i]
      const cc = alignCoords[j]
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFunction(cr + dy, cc + dx, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
        }
      }
    }
  }

  // Réservation des zones Format Info + Dark Module
  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      isFunction[i][8] = true
      isFunction[8][i] = true
    }
  }
  for (let i = 0; i < 8; i++) {
    isFunction[8][size - 1 - i] = true
  }
  for (let i = 0; i < 7; i++) {
    isFunction[size - 1 - i][8] = true
  }
  setFunction(4 * version + 9, 8, true)

  // Version Info (si version >= 7)
  if (version >= 7) {
    let rem = version
    for (let i = 0; i < 12; i++) {
      rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    }
    const vBits = (version << 12) | rem
    for (let i = 0; i < 18; i++) {
      const bit = ((vBits >>> i) & 1) !== 0
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      setFunction(a, b, bit)
      setFunction(b, a, bit)
    }
  }

  // 4. Placement Zigzag des bits de données
  let bitIdx = 0
  const totalBits = allCodewords.length * 8
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const c = right - j
        const upward = ((right + 1) & 2) === 0
        const r = upward ? size - 1 - vert : vert
        if (!isFunction[r][c] && bitIdx < totalBits) {
          const byte = allCodewords[bitIdx >>> 3]
          const bit = ((byte >>> (7 - (bitIdx & 7))) & 1) !== 0
          modules[r][c] = bit
          bitIdx++
        }
      }
    }
  }

  // 5. Application du Masque 0 : (r + c) % 2 === 0
  const mask = 0
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!isFunction[r][c] && (r + c) % 2 === 0) {
        modules[r][c] = !modules[r][c]
      }
    }
  }

  // 6. Écriture des 15 bits de Format Info (ECC Level L = 0b01, mask = 0)
  const formatData = (0b01 << 3) | mask
  let fRem = formatData
  for (let i = 0; i < 10; i++) {
    fRem = (fRem << 1) ^ ((fRem >>> 9) * 0x537)
  }
  const formatBits = ((formatData << 10) | fRem) ^ 0x5412
  const getFBit = (i: number) => ((formatBits >>> i) & 1) !== 0

  for (let i = 0; i <= 5; i++) setFunction(i, 8, getFBit(i))
  setFunction(7, 8, getFBit(6))
  setFunction(8, 8, getFBit(7))
  setFunction(8, 7, getFBit(8))
  for (let i = 9; i < 15; i++) setFunction(8, 14 - i, getFBit(i))

  for (let i = 0; i < 8; i++) setFunction(8, size - 1 - i, getFBit(i))
  for (let i = 8; i < 15; i++) setFunction(size - 15 + i, 8, getFBit(i))
  setFunction(4 * version + 9, 8, true)

  return modules
}
