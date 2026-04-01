import { Badge } from "@/components/ui/badge";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import type { Parameter } from "@/server/api/api-docs/vouchers/schema";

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
		<div className="rounded-lg border bg-card/30 overflow-hidden">
			<Table>
				<TableHeader className="bg-muted/50">
					<TableRow className="hover:bg-transparent border-b">
						<TableHead className="w-[200px] font-bold py-4">
							Parameter
						</TableHead>
						<TableHead className="w-[120px] font-bold py-4">Required</TableHead>
						<TableHead className="font-bold py-4">Description</TableHead>
						<TableHead className="w-[180px] font-bold py-4 text-right">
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
		<TableRow className="hover:bg-muted/20 border-b last:border-0">
			<TableCell className="py-4">
				<div className="flex flex-col gap-1">
					<span className="font-mono font-bold text-primary">
						{isPath ? ":" : ""}
						{param.name}
					</span>
					<span className="text-xs text-muted-foreground font-mono">
						{param.type}
					</span>
				</div>
			</TableCell>
			<TableCell className="py-4">
				{param.required ? (
					<Badge
						variant="default"
						className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/10"
					>
						Required
					</Badge>
				) : (
					<Badge
						variant="outline"
						className="text-muted-foreground border-muted-foreground/20"
					>
						Optional
					</Badge>
				)}
			</TableCell>
			<TableCell className="py-4">
				<div className="space-y-1.5">
					<p className="text-sm text-foreground leading-relaxed">
						{param.description}
					</p>
					{param.enum && (
						<div className="flex flex-wrap gap-1.5 items-center">
							<span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
								Allowed:
							</span>
							{param.enum.map((val) => (
								<code
									key={val}
									className="bg-muted px-1.5 py-0.5 rounded text-[11px] font-mono border"
								>
									{val}
								</code>
							))}
						</div>
					)}
					{param.default !== undefined && (
						<div className="flex items-center gap-1.5">
							<span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
								Default:
							</span>
							<code className="bg-muted px-1.5 py-0.5 rounded text-[11px] font-mono border italic">
								{String(param.default)}
							</code>
						</div>
					)}
				</div>
			</TableCell>
			<TableCell className="py-4 text-right">
				{param.example ? (
					<code className="bg-primary/5 px-2 py-1 rounded text-xs font-mono text-primary border border-primary/10">
						{String(param.example)}
					</code>
				) : (
					<span className="text-xs text-muted-foreground italic">—</span>
				)}
			</TableCell>
		</TableRow>
	);
}
