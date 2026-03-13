import { ImagePlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { Image } from "./image";

interface NewImageUploadInputProps {
	value?: string | File;
	onChange: (value: File | null) => void;
	disabled?: boolean;
	loading?: boolean;
	label?: string;
	className?: string;
}

export function NewImageUploadInput({
	value,
	onChange,
	disabled,
	loading,
	label = "Cover Image",
	className,
}: NewImageUploadInputProps) {
	const [previewUrl, setPreviewUrl] = useState<string | null>(null);

	useEffect(() => {
		if (value instanceof File) {
			const url = URL.createObjectURL(value);
			setPreviewUrl(url);
			return () => {
				if (url) URL.revokeObjectURL(url);
			};
		}
		setPreviewUrl(null);
	}, [value]);

	const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		onChange(file);
	};

	const handleRemove = (e: React.MouseEvent) => {
		e.preventDefault();
		e.stopPropagation();
		onChange(null);
	};

	const hasImage = !!previewUrl || (typeof value === "string" && value !== "");
	const isProcessing = loading;

	return (
		<div className={cn("flex flex-col gap-3 w-full", className)}>
			<div className="relative group w-full aspect-[21/9] rounded-xl overflow-hidden border-2 border-dashed border-muted-foreground/20 bg-muted/30 hover:bg-muted/50 transition-colors">
				<input
					id="cover-upload"
					type="file"
					accept="image/*"
					className="hidden"
					onChange={handleImageChange}
					disabled={disabled || isProcessing}
				/>

				{hasImage ? (
					<div className="relative w-full h-full">
						{previewUrl ? (
							<img
								src={previewUrl}
								alt="Preview"
								className="h-full w-full object-cover"
							/>
						) : (
							<Image
								src={value as string}
								alt={label}
								className="h-full w-full object-cover"
							/>
						)}

						{/* Hover Overlay */}
						<Label
							htmlFor="cover-upload"
							className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100"
						>
							<span className="text-sm font-medium text-white px-4 py-2 rounded-lg border border-white/40 backdrop-blur-sm">
								Click to change
							</span>
						</Label>
					</div>
				) : (
					<Label
						htmlFor="cover-upload"
						className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
					>
						<div className="p-3 bg-background/50 rounded-full border border-muted-foreground/10 group-hover:scale-110 transition-transform">
							<ImagePlus className="h-6 w-6" />
						</div>
						<span className="text-sm font-medium">Add cover image</span>
					</Label>
				)}

				{isProcessing && (
					<div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-[2px]">
						<Spinner className="h-8 w-8 text-primary" />
					</div>
				)}
			</div>

			{hasImage && !isProcessing && (
				<button
					type="button"
					onClick={handleRemove}
					className="flex items-center gap-1.5 text-destructive hover:text-destructive/80 transition-colors text-sm font-medium self-start px-1"
				>
					<X className="h-4 w-4" />
					Remove cover
				</button>
			)}
		</div>
	);
}
