import { EnvVarWarning } from "@/components/env-var-warning";
import { AuthButton } from "@/components/auth-button";
import { Hero } from "@/components/hero";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { hasEnvVars } from "@/lib/utils";
import Link from "next/link";
import { Suspense } from "react";

export default function Home() {
	return (
		<main className="min-h-screen flex flex-col items-center">
			<div className="grid grid-rows-[auto_1fr_auto] w-full min-h-screen gap-20 items-center">
				<nav className="w-full flex justify-center border-b border-b-foreground/10 h-16">
					<div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
						<div className="flex gap-5 items-center font-semibold">
							<Link href={"/"} className="text-xl font-bold">SaaS Starter Kit</Link>
						</div>
						{!hasEnvVars ? (
							<EnvVarWarning />
						) : (
							<Suspense>
								<AuthButton />
							</Suspense>
						)}
					</div>
				</nav>

				<Hero />

				<footer className="w-full flex items-center justify-center border-t mx-auto text-center text-sm gap-8 py-16">
					<div className="flex items-center gap-6">
						<p>
							Built with{" "}
							<a
								href="https://supabase.com/?utm_source=create-next-app&utm_medium=template&utm_term=nextjs"
								target="_blank"
								className="font-bold hover:underline"
								rel="noreferrer"
							>
								Supabase
							</a>{" "}
							&{" "}
							<a
								href="https://nextjs.org/"
								target="_blank"
								className="font-bold hover:underline"
								rel="noreferrer"
							>
								Next.js
							</a>
						</p>
						<ThemeSwitcher />
					</div>
				</footer>
			</div>
		</main>
	);
}
