export const CLOUDINARY_ERRORS = {
    IMAGE_UPLOAD_FAILED: 'Image upload failed.',
    IMAGE_DELETION_FAILED: (publicId: string, result: string) =>
        `Cloudinary image deletion failed. Public ID: ${publicId}, Result: ${result}`,
} as const;
