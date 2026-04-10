import { User } from "lucide-react";
import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Image } from "./image";

interface ImageUploadInputProps {
	value?: string | File;
	onChange: (value: File) => void;
	disabled?: boolean;
	loading?: boolean;
	label?: string;
}

export function ImageUploadInput({
	value,
	onChange,
	disabled,
	loading,
	label = "Profile Picture",
}: ImageUploadInputProps) {
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);

	// Create local preview URL when a File is selected
	useEffect(() => {
		if (value instanceof File) {
			const url = URL.createObjectURL(value);
			setPreviewUrl(url);
			return () => URL.revokeObjectURL(url);
		}
		setPreviewUrl(null);
	}, [value]);

	const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		onChange(file);
	};

	const isProcessing = loading;

	return (
		<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
			<div className="group relative">
				<div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-muted bg-muted">
					{previewUrl ? (
						<img
							src={previewUrl}
							alt="Preview"
							className="h-full w-full object-cover"
						/>
					) : value && typeof value === "string" ? (
						<Image
							src={value}
							width={96}
							height={96}
							alt={label}
							className="h-full w-full object-cover"
						/>
					) : (
						<User className="h-12 w-12 text-muted-foreground" />
					)}
					{isProcessing && (
						<div className="absolute inset-0 flex items-center justify-center rounded-full bg-background/50">
							<Spinner className="h-6 w-6" />
						</div>
					)}
				</div>
				<Label
					htmlFor="avatar-upload"
					className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100"
				>
					<span className="font-medium text-white text-xs">Change</span>
				</Label>
				<input
					id="avatar-upload"
					type="file"
					accept="image/*"
					className="hidden"
					onChange={handleImageChange}
					disabled={disabled || isProcessing}
				/>
			</div>
			<div className="space-y-1">
				<h4 className="font-medium text-sm">{label}</h4>
				<p className="text-muted-foreground text-xs">
					JPG, PNG or WebP. Max 2MB.
				</p>
			</div>
		</div>
	);
}
