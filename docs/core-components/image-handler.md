# Image Handler

The `ImageHandler` is a specialized suite of tools for high-performance, responsive image delivery and secure uploads. It bridges the React frontend, the Rust Image Service, and the Rails backend.

## Location
`src/components/image-handler/`

## Components

### `<Image />`
A high-performance image component powered by `@unpic/react`. It automatically generates `srcset` and `sizes` attributes for responsive delivery.

**Key Features:**
- **Automatic Prefixing**: Pass a simple UUID token, and it will automatically prefix it with the `VITE_IMAGE_SERVICE_URL`.
- **Responsive**: Generates multiple source sizes automatically.
- **Optimized**: Communicates with the Rust service's `/opt` endpoint for on-the-fly resizing and format conversion.

```tsx
import { Image } from "@/components/image-handler";

// Basic usage with a token
<Image src="uuid-token" width={400} height={300} alt="Description" />

// Custom layout
<Image src="uuid-token" layout="fullWidth" aspectRatio={16/9} />
```

### `<ImageUploadInput />`
A form-ready component for selecting and previewing images.

**Key Features:**
- **Local Preview**: Uses `Blob URLs` to show selected images instantly without uploading.
- **Delayed Upload**: Works perfectly with the "Delayed Upload" strategy to save storage.
- **Form Integration**: Designed to be used with `@tanstack/react-form`.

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

## Utilities

### `useImageUpload`
The core hook for communicating with the Rust Image Service.

```tsx
const { upload, isPending } = useImageUpload();

const { token } = await upload(file, { folder: "uploads" });
```

### `dinerzflowTransformer`
An Unpic-compatible transformer that maps layout requests to the Rust service's query parameters (`?w=&h=&type=`).
