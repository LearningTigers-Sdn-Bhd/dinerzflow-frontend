# How to Use Image Upload

This guide explains the secure "Delayed Upload" architecture used in DinerzFlow.

## The Architecture

DinerzFlow uses a **Two-Stage Upload** process to ensure high performance and security:

1.  **Stage 1 (Binary Storage)**: The image file is sent to the **Rust Image Service**. It returns a unique UUID `token`.
2.  **Stage 2 (Record Linking)**: The `token` is sent to the **Rails Backend**. It links the token to a specific model (e.g., a User).

## Implementation Guide

### 1. Simple Form Usage

The most common way to implement this is inside a form submission:

```tsx
const { upload } = useImageUpload();
const updateMutation = useUpdateProfileImageMutation();

const onSubmit = async ({ value }) => {
  let token = value.existing_token;

  // 1. Upload to Rust if a new file was selected
  if (value.file instanceof File) {
    const response = await upload(value.file, { folder: "example" });
    token = response.token;
  }

  // 2. Save the token to Rails
  await updateMutation.mutateAsync(token);
};
```

## ⚠️ CRITICAL WARNING: Security & Performance

> [!CAUTION]
> **NEVER SEND IMAGE BINARY DATA TO THE RAILS BACKEND.**

### Why?
1.  **Thread Blocking**: Rails is designed for business logic. Processing binary data or handling multipart uploads can block worker threads, slowing down the entire application.
2.  **Redundant Storage**: The Rails database should only store the **Pointer** (the `image_token`). The actual bytes belong in the specialized Image Service.
3.  **Cost & Complexity**: Sending binaries through multiple layers increases latency and memory usage on your API servers.

### The Rule
*   **Rust Service (Port 3001)**: Handles `File`, `Blob`, and `Multipart`.
*   **Rails Backend (Port 3000)**: Handles `JSON` and `Strings` (tokens).

## Best Practices

- **Delayed Upload**: Always wait for the user to click "Save" before calling the `upload` hook. This prevents "orphaned" images from wasting storage space if a user changes their mind.
- **Local Previews**: Use `URL.createObjectURL(file)` for instant UI feedback before the upload begins.
- **Error Handling**: Always wrap the `upload` call in a try/catch block, though the `useImageUpload` hook provides built-in toast notifications for common failures.
