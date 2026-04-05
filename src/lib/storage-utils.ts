import fs from "node:fs";
import path from "node:path";

/**
 * Utility to manage voucher image persistence in the local storage volume.
 * Storage Path: /app/storage/vouchers/
 * Filename: {public_id}-{updated_at}.png
 */

const STORAGE_DIR = path.resolve(process.cwd(), "storage/vouchers");

/**
 * Ensures the storage directory exists.
 */
function ensureStorageDir() {
	if (!fs.existsSync(STORAGE_DIR)) {
		console.log(`[storage-utils] Creating storage directory: ${STORAGE_DIR}`);
		fs.mkdirSync(STORAGE_DIR, { recursive: true });
	}
}

/**
 * Returns the local file path for a voucher image.
 */
export function getVoucherImagePath(
	publicId: string,
	updatedAt: number | string,
) {
	return path.join(STORAGE_DIR, `${publicId}-${updatedAt}.png`);
}

/**
 * Checks if a voucher image with a specific version exists in storage.
 */
export function checkImageExists(
	publicId: string,
	updatedAt: number | string,
): boolean {
	const filePath = getVoucherImagePath(publicId, updatedAt);
	return fs.existsSync(filePath);
}

/**
 * Persists a generated voucher image buffer to disk.
 */
export async function saveImageToStorage(
	publicId: string,
	updatedAt: number | string,
	buffer: Uint8Array,
) {
	try {
		ensureStorageDir();
		const filePath = getVoucherImagePath(publicId, updatedAt);
		console.log(`[storage-utils] Saving image to: ${filePath}`);
		fs.writeFileSync(filePath, buffer);
		return true;
	} catch (error) {
		console.error(
			`[storage-utils] Failed to save image for ${publicId} (v${updatedAt}):`,
			error,
		);
		return false;
	}
}

/**
 * Retrieves a voucher image buffer from storage.
 */
export async function getImageFromStorage(
	publicId: string,
	updatedAt: number | string,
): Promise<Buffer | null> {
	try {
		const filePath = getVoucherImagePath(publicId, updatedAt);
		if (!fs.existsSync(filePath)) return null;

		return fs.readFileSync(filePath);
	} catch (error) {
		console.error(
			`[storage-utils] Failed to read image for ${publicId} (v${updatedAt}):`,
			error,
		);
		return null;
	}
}
