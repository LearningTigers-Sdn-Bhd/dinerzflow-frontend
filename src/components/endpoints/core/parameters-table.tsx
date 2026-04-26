import { Badge } from "@/components/ui/badge";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

type Parameter = {
	name: string;
	type: string;
	required: boolean;
	description: string;
	example?: unknown;
	enum?: string[];
	default?: unknown;
};

interface ParametersTableProps {
	pathParams?: Parameter[];
	queryParams?: Parameter[];
}

export function ParametersTable({
	pathParams = [],
	queryParams = [],
}: ParametersTableProps) {
	const hasParams = pathParams.length > 0 || queryParams.length > 0;

	if (!hasParams) return null;

	return (
		<div className="overflow-hidden rounded-lg border bg-card/30">
			<Table>
				<TableHeader className="bg-muted/50">
					<TableRow className="border-b hover:bg-transparent">
						<TableHead className="w-[200px] py-4 font-bold">
							Parameter
						</TableHead>
						<TableHead className="w-[120px] py-4 font-bold">Required</TableHead>
						<TableHead className="py-4 font-bold">Description</TableHead>
						<TableHead className="w-[180px] py-4 text-right font-bold">
							Example
						</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{/* Path Parameters Section */}
					{pathParams.map((param) => (
						<ParameterRow key={`path-${param.name}`} param={param} isPath />
					))}

					{/* Query Parameters Section */}
					{queryParams.map((param) => (
						<ParameterRow key={`query-${param.name}`} param={param} />
					))}
				</TableBody>
			</Table>
		</div>
	);
}

function ParameterRow({
	param,
	isPath = false,
}: {
	param: Parameter;
	isPath?: boolean;
}) {
	return (
		<TableRow className="border-b last:border-0 hover:bg-muted/20">
			<TableCell className="py-4">
				<div className="flex flex-col gap-1">
					<span className="font-bold font-mono text-primary">
						{isPath ? ":" : ""}
						{param.name}
					</span>
					<span className="font-mono text-muted-foreground text-xs">
						{param.type}
					</span>
				</div>
			</TableCell>
			<TableCell className="py-4">
				{param.required ? (
					<Badge
						variant="default"
						className="border-primary/20 bg-primary/10 text-primary hover:bg-primary/10"
					>
						Required
					</Badge>
				) : (
					<Badge
						variant="outline"
						className="border-muted-foreground/20 text-muted-foreground"
					>
						Optional
					</Badge>
				)}
			</TableCell>
			<TableCell className="py-4">
				<div className="space-y-1.5">
					<p className="text-foreground text-sm leading-relaxed">
						{param.description}
					</p>
					{param.enum && (
						<div className="flex flex-wrap items-center gap-1.5">
							<span className="font-bold text-[10px] text-muted-foreground uppercase tracking-wider">
								Allowed:
							</span>
							{param.enum.map((val) => (
								<code
									key={val}
									className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px]"
								>
									{val}
								</code>
							))}
						</div>
					)}
					{param.default !== undefined && (
						<div className="flex items-center gap-1.5">
							<span className="font-bold text-[10px] text-muted-foreground uppercase tracking-wider">
								Default:
							</span>
							<code className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px] italic">
								{String(param.default)}
							</code>
						</div>
					)}
				</div>
			</TableCell>
			<TableCell className="py-4 text-right">
				{param.example ? (
					<code className="rounded border border-primary/10 bg-primary/5 px-2 py-1 font-mono text-primary text-xs">
						{String(param.example)}
					</code>
				) : (
					<span className="text-muted-foreground text-xs italic">—</span>
				)}
			</TableCell>
		</TableRow>
	);
}
