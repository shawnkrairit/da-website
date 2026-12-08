import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

/**
 * Where documents sent from the website are kept. Never the public image folder: only the back office reads them,
 * after a sign-in, and each is deleted 30 days after it arrives unless the sender became a client.
 *
 * Today this is a folder on the server, named by UPLOAD_DIR (localhost only). For the live site, put a private
 * bucket behind the same three functions (for example Cloudflare R2 or Amazon S3 in Singapore, with encryption
 * and a 30-day delete rule on the bucket itself), so a file is deleted even if this app is not running.
 */
const root = () => {
    const dir = process.env.UPLOAD_DIR
    if (!dir || !path.isAbsolute(dir)) throw new Error('UPLOAD_DIR is not set')
    return dir
}

export const storageReady = () => !!process.env.UPLOAD_DIR && path.isAbsolute(process.env.UPLOAD_DIR)

// keys are made here from ids, never from a file's own name
const where = (key: string) => {
    if (!/^[0-9a-f-]{36}\/[0-9a-f-]{36}$/.test(key)) throw new Error('bad key')
    return path.join(root(), key)
}

export async function putFile(key: string, data: Uint8Array) {
    const file = where(key)
    await mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
    await writeFile(file, data, { mode: 0o600 })
}

export const getFile = (key: string) => readFile(where(key))

export const deleteFile = (key: string) => rm(where(key), { force: true })
