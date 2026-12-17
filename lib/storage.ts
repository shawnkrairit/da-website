import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { AwsClient } from 'aws4fetch'

/**
 * Where documents sent from the website are kept. Never the public image folder: only the back office reads them,
 * after a sign-in, and each is deleted 30 days after it arrives unless the sender became a client.
 *
 * Two places, chosen by the server's settings:
 * - A private bucket (Cloudflare R2 or DigitalOcean Spaces): S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID,
 *   S3_SECRET_ACCESS_KEY, and S3_REGION ("auto" for R2, "us-east-1" for Spaces). Needed on any server whose own disk
 *   is wiped on each deploy, such as DigitalOcean App Platform. Give the bucket no public access, and a 30-day delete
 *   rule of its own, so a file is deleted even if this app is not running.
 * - A folder on this computer, UPLOAD_DIR (localhost only).
 */
/** A value still holding the app spec's placeholder counts as not set, so the back office never shows storage as on
 * before the real bucket is entered */
const set = (v?: string) => (v && v !== 'SET-IN-CONSOLE' ? v : undefined)

const bucket = () => {
    const env = process.env
    const [endpoint, name, accessKeyId, secretAccessKey] = [env.S3_ENDPOINT, env.S3_BUCKET, env.S3_ACCESS_KEY_ID, env.S3_SECRET_ACCESS_KEY].map(set)
    if (!endpoint?.startsWith('https://') || !name || !accessKeyId || !secretAccessKey) return null
    return {
        base: `${endpoint.replace(/\/$/, '')}/${name}`,
        client: new AwsClient({ accessKeyId, secretAccessKey, service: 's3', region: process.env.S3_REGION || 'auto' }),
    }
}

const folder = () => {
    const dir = process.env.UPLOAD_DIR
    return dir && path.isAbsolute(dir) ? dir : null
}

/** For the back office's status line. */
export const storageKind = (): 'bucket' | 'folder' | null => (bucket() ? 'bucket' : folder() ? 'folder' : null)

export const storageReady = () => storageKind() !== null

// keys are made here from ids, never from a file's own name
const checked = (key: string) => {
    if (!/^[0-9a-f-]{36}\/[0-9a-f-]{36}$/.test(key)) throw new Error('bad key')
    return key
}

const inFolder = (key: string) => {
    const dir = folder()
    if (!dir) throw new Error('No private storage is set (S3_* or UPLOAD_DIR)')
    return path.join(dir, checked(key))
}

export async function putFile(key: string, data: Uint8Array) {
    const b = bucket()
    if (b) {
        const res = await b.client.fetch(`${b.base}/${checked(key)}`, {
            method: 'PUT',
            body: new Uint8Array(data),
            headers: { 'Content-Type': 'application/octet-stream' },
        })
        if (!res.ok) throw new Error(`The bucket refused the file (${res.status})`)
        return
    }
    const file = inFolder(key)
    await mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
    await writeFile(file, data, { mode: 0o600 })
}

export async function getFile(key: string): Promise<Buffer> {
    const b = bucket()
    if (b) {
        const res = await b.client.fetch(`${b.base}/${checked(key)}`)
        if (!res.ok) throw new Error(`The bucket did not return the file (${res.status})`)
        return Buffer.from(await res.arrayBuffer())
    }
    return readFile(inFolder(key))
}

export async function deleteFile(key: string) {
    const b = bucket()
    if (b) {
        const res = await b.client.fetch(`${b.base}/${checked(key)}`, { method: 'DELETE' })
        if (!res.ok && res.status !== 404) throw new Error(`The bucket did not delete the file (${res.status})`)
        return
    }
    await rm(inFolder(key), { force: true })
}
