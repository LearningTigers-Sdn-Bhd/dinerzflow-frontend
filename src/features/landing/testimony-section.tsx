import { TestimonyCard } from "@/components/landing/testimony-card";

const testimonials = [
	{
		body: "DinerzFlow completely changed how we handle Friday nights. We used to comp at least 3 meals a weekend due to lost tickets. Now, it's a well-oiled machine. Staff turnover dropped by 20%.",
		author: {
			name: "Sarah Jenkins",
			handle: "Owner, The Rustic Spoon",
			imageUrl:
				"https://images.unsplash.com/photo-1494790108377-be9c29b29330?fit=facearea&facepad=2&w=256&h=256&q=80",
		},
	},
	{
		body: "I've used every legacy POS system out there. DinerzFlow is the first one that actually feels like it was built by someone who worked on a line. It's incredibly fast and intuitive.",
		author: {
			name: "Marcus Chen",
			handle: "Executive Chef, Neon Bistro",
			imageUrl:
				"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?fit=facearea&facepad=2&w=256&h=256&q=80",
		},
	},
	{
		body: "The offline mode saved us when our ISP went down during a Sunday brunch rush. The system didn't skip a beat, and synced everything perfectly when the internet came back. Incredible.",
		author: {
			name: "Elena Rodriguez",
			handle: "GM, Coastal Cafe",
			imageUrl:
				"https://images.unsplash.com/photo-1438761681033-6461ffad8d80?fit=facearea&facepad=2&w=256&h=256&q=80",
		},
	},
	{
		body: "Finally, a system that understands how a kitchen actually works. The KDS is a game-changer for our expeditors. No more shouting, just smooth service.",
		author: {
			name: "James Wilson",
			handle: "Head Chef, Blue Anchor",
			imageUrl:
				"https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?fit=facearea&facepad=2&w=256&h=256&q=80",
		},
	},
	{
		body: "Onboarding was surprisingly fast. We switched our three locations over in a single weekend. The analytics dashboard gives me exactly the data I need to stay profitable.",
		author: {
			name: "Linda Thompson",
			handle: "Managing Director, Urban Greens",
			imageUrl:
				"https://images.unsplash.com/photo-1517841905240-472988babdf9?fit=facearea&facepad=2&w=256&h=256&q=80",
		},
	},
	{
		body: "The guest experience has improved drastically since we started using DinerzFlow. Table turns are faster, and my servers are much more relaxed and attentive.",
		author: {
			name: "David Park",
			handle: "Owner, Soba House",
			imageUrl:
				"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?fit=facearea&facepad=2&w=256&h=256&q=80",
		},
	},
];

export function TestimonySection() {
	return (
		<section
			id="testimonials"
			className="bg-white py-24 sm:py-32 relative overflow-hidden"
		>
			{/* Decorative elements */}
			<div className="absolute top-0 right-0 -translate-y-12 translate-x-1/4">
				<div className="w-96 h-96 bg-rose-50 rounded-full blur-3xl opacity-50" />
			</div>

			<div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
				<div className="mx-auto max-w-2xl text-center mb-16 md:mb-20">
					<h2 className="text-base font-semibold leading-7 text-rose-600 uppercase tracking-widest">
						Testimonials
					</h2>
					<p className="mt-2 text-4xl font-black tracking-tighter text-slate-900 sm:text-5xl uppercase">
						Loved by the Best <br />
						<span className="text-rose-600">in the Business</span>
					</p>
				</div>

				<div className="mx-auto grid max-w-2xl grid-cols-1 gap-8 lg:max-w-none lg:grid-cols-3">
					{testimonials.map((testimonial) => (
						<TestimonyCard
							key={testimonial.author.name}
							body={testimonial.body}
							author={testimonial.author}
						/>
					))}
				</div>
			</div>
		</section>
	);
}
