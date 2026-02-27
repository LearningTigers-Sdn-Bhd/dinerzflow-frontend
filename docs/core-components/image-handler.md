# ImageHandler

Source: `src/components/image-handler/`

A suite of components and hooks for responsive image display and secure two-stage image uploads. Bridges the React frontend, the Rust Image Service, and the Rails backend.

---

## Architecture

DinerzFlow uses a **two-stage upload** process:

1. **Stage 1 — Binary storage**: The image file is sent to the **Rust Image Service**. It returns a UUID `token`.
2. **Stage 2 — Record linking**: The `token` is sent to the **Rails backend**. It links the token to a model record.

> **Never send binary image data to the Rails backend.** Rails handles JSON and strings (tokens) only. The Rust service handles `File`, `Blob`, and multipart data.

---

## Components

### `<Image />`

High-performance image display powered by `@unpic/react`. Automatically generates `srcset` and `sizes` for responsive delivery.

```tsx
import { Image } from "@/components/image-handler";

// Pass a UUID token — automatically prefixed with VITE_IMAGE_SERVICE_URL
<Image src="uuid-token" width={400} height={300} alt="Description" />

// Full-width with aspect ratio
<Image src="uuid-token" layout="fullWidth" aspectRatio={16 / 9} alt="Banner" />
```

The `dinerzflowTransformer` maps layout requests to the Rust service's query params (`?w=&h=&type=`).

### `<ImageUploadInput />`

Form-ready component for selecting and previewing images. Designed for use with `@tanstack/react-form`.

```tsx
<form.Field name="avatar">
  {(field) => (
    <ImageUploadInput
      value={field.state.value}
      onChange={(file) => field.handleChange(file)}
      folder="profiles"
    />
  )}
</form.Field>
```

- Shows a local preview via `URL.createObjectURL` before upload
- Does not upload on selection — upload happens on form submit (delayed upload)

---

## Hook

### `useImageUpload`

Core hook for uploading to the Rust Image Service.

```ts
const { upload, isPending } = useImageUpload();

const { token } = await upload(file, { folder: "uploads" });
```

| Param | Type | Description |
|-------|------|-------------|
| `file` | `File` | The file to upload |
| `options.folder` | `string` | Storage folder on the Rust service |

Returns `{ token: string }` — the UUID to send to the Rails backend.

---

## Form submit pattern

Always delay the upload until the user clicks "Save". Never upload on file selection.

```ts
const { upload } = useImageUpload();

const onSubmit = async ({ value }) => {
  let token = value.existing_token;

  // Upload to Rust only if a new file was selected
  if (value.file instanceof File) {
    const response = await upload(value.file, { folder: "profiles" });
    token = response.token;
  }

  // Send only the token to Rails
  await updateProfileImage(token);
};
```

---

## Error handling

`useImageUpload` provides built-in toast notifications for common upload failures. Wrap in try/catch only when you need custom error handling beyond the default toasts.

---

## Service boundaries

| Service | Port | Accepts |
|---------|------|---------|
| Rust Image Service | 3001 | `File`, `Blob`, multipart |
| Rails Backend | 3000 | JSON, strings (tokens) |

---

## Best practices

- **Delayed upload**: Wait for form submit before calling `upload`. Prevents orphaned images if the user cancels.
- **Local previews**: Use `URL.createObjectURL(file)` for instant feedback — `<ImageUploadInput />` does this automatically.
- **Token only to Rails**: The Rails backend stores only the `image_token` string, never binary data.
- **Folder naming**: Use consistent, descriptive folder names (`"profiles"`, `"restaurants"`, `"banners"`) to organize storage.
