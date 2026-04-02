export function SeeInActionSection() {
	return (
		<section
			id="see-in-action"
			className="py-24 sm:py-32 bg-slate-50 relative overflow-hidden"
		>
			<div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
				<div className="mx-auto max-w-2xl text-center mb-16 md:mb-20">
					<h2 className="text-base font-semibold leading-7 text-rose-600 uppercase tracking-widest">
						See It Live
					</h2>
					<p className="mt-2 text-4xl font-black tracking-tighter text-slate-900 sm:text-5xl uppercase">
						Watch DinerzFlow <br />
						<span className="text-rose-600">In Action</span>
					</p>
					<p className="mt-6 text-lg leading-8 text-slate-600 font-medium">
						A simple, 3-step visualization showing how easy it is to manage a
						full house without breaking a sweat.
					</p>
				</div>

				<div className="mx-auto max-w-5xl">
					{/* Video Wrapper */}
					<div className="relative aspect-video rounded-[2rem] bg-slate-900 overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)] border border-slate-800 group">
						<iframe
							className="absolute inset-0 w-full h-full"
							src="https://www.youtube.com/embed/z_tKEKksF-s?autoplay=0&controls=1&rel=0&modestbranding=1"
							title="DinerzFlow in Action"
							allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
							allowFullScreen
						></iframe>
					</div>

					{/* 4-Step Process */}
					<div className="mt-20 grid grid-cols-1 gap-px bg-slate-100 sm:grid-cols-2 lg:grid-cols-4 shadow-xl border border-slate-100 overflow-hidden rounded-3xl">
						<div className="bg-white p-8 flex flex-col items-center text-center group transition-colors hover:bg-rose-50/50">
							<div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 font-black text-rose-600 text-2xl ring-1 ring-slate-900/5 group-hover:bg-white transition-colors">
								1
							</div>
							<h3 className="text-xl font-black uppercase tracking-tighter text-slate-900 mb-4 leading-tight">
								Reserve & Confirm
							</h3>
							<p className="text-slate-600 font-medium leading-relaxed">
								A guest starts a booking via WhatsApp. Our system handles the
								flow instantly, confirming the table and updating your floor
								map.
							</p>
						</div>

						<div className="bg-white p-8 flex flex-col items-center text-center group transition-colors hover:bg-rose-50/50">
							<div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 font-black text-rose-600 text-2xl ring-1 ring-slate-900/5 group-hover:bg-white transition-colors">
								2
							</div>
							<h3 className="text-xl font-black uppercase tracking-tighter text-slate-900 mb-4 leading-tight">
								Seat & Menu
							</h3>
							<p className="text-slate-600 font-medium leading-relaxed">
								Upon arrival, guests scan a QR code to view today's menu catalog
								on WhatsApp. You focus on the service.
							</p>
						</div>

						<div className="bg-white p-8 flex flex-col items-center text-center group transition-colors hover:bg-rose-50/50">
							<div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 font-black text-rose-600 text-2xl ring-1 ring-slate-900/5 group-hover:bg-white transition-colors">
								3
							</div>
							<h3 className="text-xl font-black uppercase tracking-tighter text-slate-900 mb-4 leading-tight">
								Vouchers Reward
							</h3>
							<p className="text-slate-600 font-medium leading-relaxed">
								Reward your guests with digital voucher tickets delivered
								directly to their WhatsApp chat for their next visit.
							</p>
						</div>

						<div className="bg-white p-8 flex flex-col items-center text-center group transition-colors hover:bg-rose-50/50">
							<div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 font-black text-rose-600 text-2xl ring-1 ring-slate-900/5 group-hover:bg-white transition-colors">
								4
							</div>
							<h3 className="text-xl font-black uppercase tracking-tighter text-slate-900 mb-4 leading-tight">
								Data Capture
							</h3>
							<p className="text-slate-600 font-medium leading-relaxed">
								Build your guest list through a simple, one-time interaction
								form directly within WhatsApp. No app downloads required.
							</p>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
}
