export function SeeInActionSection() {
	return (
		<section
			id="see-in-action"
			className="relative overflow-hidden bg-slate-50 py-24 sm:py-32"
		>
			<div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
				<div className="mx-auto mb-16 max-w-2xl text-center md:mb-20">
					<h2 className="font-semibold text-base text-rose-600 uppercase leading-7 tracking-widest">
						See It Live
					</h2>
					<p className="mt-2 font-black text-4xl text-slate-900 uppercase tracking-tighter sm:text-5xl">
						Watch DinerzFlow <br />
						<span className="text-rose-600">In Action</span>
					</p>
					<p className="mt-6 font-medium text-lg text-slate-600 leading-8">
						A simple, 3-step visualization showing how easy it is to manage a
						full house without breaking a sweat.
					</p>
				</div>

				<div className="mx-auto max-w-5xl">
					{/* Video Wrapper */}
					<div className="group relative aspect-video overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-900 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.3)]">
						<iframe
							className="absolute inset-0 h-full w-full"
							src="https://www.youtube.com/embed/z_tKEKksF-s?autoplay=0&controls=1&rel=0&modestbranding=1"
							title="DinerzFlow in Action"
							allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
							allowFullScreen
						></iframe>
					</div>

					{/* 4-Step Process */}
					<div className="mt-20 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-slate-100 bg-slate-100 shadow-xl sm:grid-cols-2 lg:grid-cols-4">
						<div className="group flex flex-col items-center bg-white p-8 text-center transition-colors hover:bg-rose-50/50">
							<div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 font-black text-2xl text-rose-600 ring-1 ring-slate-900/5 transition-colors group-hover:bg-white">
								1
							</div>
							<h3 className="mb-4 font-black text-slate-900 text-xl uppercase leading-tight tracking-tighter">
								Reserve & Confirm
							</h3>
							<p className="font-medium text-slate-600 leading-relaxed">
								A guest starts a booking via WhatsApp. Our system handles the
								flow instantly, confirming the table and updating your floor
								map.
							</p>
						</div>

						<div className="group flex flex-col items-center bg-white p-8 text-center transition-colors hover:bg-rose-50/50">
							<div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 font-black text-2xl text-rose-600 ring-1 ring-slate-900/5 transition-colors group-hover:bg-white">
								2
							</div>
							<h3 className="mb-4 font-black text-slate-900 text-xl uppercase leading-tight tracking-tighter">
								Seat & Menu
							</h3>
							<p className="font-medium text-slate-600 leading-relaxed">
								Upon arrival, guests scan a QR code to view today's menu catalog
								on WhatsApp. You focus on the service.
							</p>
						</div>

						<div className="group flex flex-col items-center bg-white p-8 text-center transition-colors hover:bg-rose-50/50">
							<div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 font-black text-2xl text-rose-600 ring-1 ring-slate-900/5 transition-colors group-hover:bg-white">
								3
							</div>
							<h3 className="mb-4 font-black text-slate-900 text-xl uppercase leading-tight tracking-tighter">
								Vouchers Reward
							</h3>
							<p className="font-medium text-slate-600 leading-relaxed">
								Reward your guests with digital voucher tickets delivered
								directly to their WhatsApp chat for their next visit.
							</p>
						</div>

						<div className="group flex flex-col items-center bg-white p-8 text-center transition-colors hover:bg-rose-50/50">
							<div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 font-black text-2xl text-rose-600 ring-1 ring-slate-900/5 transition-colors group-hover:bg-white">
								4
							</div>
							<h3 className="mb-4 font-black text-slate-900 text-xl uppercase leading-tight tracking-tighter">
								Data Capture
							</h3>
							<p className="font-medium text-slate-600 leading-relaxed">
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
