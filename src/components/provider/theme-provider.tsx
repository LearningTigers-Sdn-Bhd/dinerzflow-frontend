import { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light" | "system";

type ThemeProviderProps = {
	children: React.ReactNode;
	defaultTheme?: Theme;
	storageKey?: string;
};

type ThemeProviderState = {
	theme: Theme;
	resolvedTheme: "dark" | "light";
	setTheme: (theme: Theme) => void;
};

const initialState: ThemeProviderState = {
	theme: "system",
	resolvedTheme: "light",
	setTheme: () => null,
};

const ThemeProviderContext = createContext<ThemeProviderState>(initialState);

export function ThemeProvider({
	children,
	defaultTheme = "system",
	storageKey = "vite-ui-theme",
	...props
}: ThemeProviderProps) {
	const [theme, setTheme] = useState<Theme>(() => {
		if (typeof window === "undefined") {
			return defaultTheme;
		}

		const savedTheme = localStorage.getItem(storageKey) as Theme | null;
		return savedTheme ?? defaultTheme;
	});

	const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">(() => {
		if (typeof window === "undefined") return "light";
		if (theme !== "system") return theme;
		return window.matchMedia("(prefers-color-scheme: dark)").matches
			? "dark"
			: "light";
	});

	useEffect(() => {
		if (typeof window === "undefined") return;

		const root = window.document.documentElement;

		root.classList.remove("light", "dark");

		if (theme === "system") {
			const mq = window.matchMedia("(prefers-color-scheme: dark)");
			const systemTheme = mq.matches ? "dark" : "light";
			root.classList.add(systemTheme);
			setResolvedTheme(systemTheme);

			// Keep resolvedTheme in sync if the OS preference changes while on "system"
			const handleChange = (e: MediaQueryListEvent) => {
				const next = e.matches ? "dark" : "light";
				root.classList.remove("light", "dark");
				root.classList.add(next);
				setResolvedTheme(next);
			};
			mq.addEventListener("change", handleChange);
			return () => mq.removeEventListener("change", handleChange);
		}

		root.classList.add(theme);
		setResolvedTheme(theme);
	}, [theme]);

	const value = {
		theme,
		resolvedTheme,
		setTheme: (theme: Theme) => {
			localStorage.setItem(storageKey, theme);
			setTheme(theme);
		},
	};

	return (
		<ThemeProviderContext.Provider {...props} value={value}>
			{children}
		</ThemeProviderContext.Provider>
	);
}

export const useTheme = () => {
	const context = useContext(ThemeProviderContext);

	if (context === undefined)
		throw new Error("useTheme must be used within ThemeProvider");

	return context;
};
