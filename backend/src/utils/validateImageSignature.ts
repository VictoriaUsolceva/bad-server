import { open } from 'fs/promises'

const IMAGE_SIGNATURES: Record<string, number[]> = {
    png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    jpeg: [0xff, 0xd8, 0xff],
    gif87a: [0x47, 0x49, 0x46, 0x38, 0x37, 0x61],
    gif89a: [0x47, 0x49, 0x46, 0x38, 0x39, 0x61],
}

export const isValidImageSignature = async (
    filePath: string
): Promise<boolean> => {
    const fileHandle = await open(filePath, 'r')
    try {
        const buffer = Buffer.alloc(8)
        const { bytesRead } = await fileHandle.read(buffer, 0, 8, 0)

        if (bytesRead < 3) {
            return false
        }

        return Object.values(IMAGE_SIGNATURES).some((signature) =>
            signature.every((byte, index) => buffer[index] === byte)
        )
    } finally {
        await fileHandle.close()
    }
}
