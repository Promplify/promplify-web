const capabilities = [
  {
    number: "01",
    title: "Structured Prompts & Variables",
    description: (
      <>
        Separate system and user instructions, detect <code className="font-mono text-xs text-[#4C1D95]">{"{{variables}}"}</code> automatically, and fill values
        before copying or launching.
      </>
    ),
  },
  {
    number: "02",
    title: "Automatic Version History",
    description: "Every content change snapshots a revision automatically so you can inspect token impact and restore earlier versions cleanly.",
  },
  {
    number: "03",
    title: "One-Click AI Launch",
    description: "Open any prompt directly in ChatGPT, Claude, Google Gemini, or Perplexity without truncating long system instructions.",
  },
  {
    number: "04",
    title: "Pinned-Version REST API",
    description: "Decouple prompts from application deploys. Retrieve exact versions over HTTPS with scoped bearer tokens and full JSON export.",
  },
];

export const Features = () => {
  return (
    <section className="border-b border-[#E4E4E7] bg-white py-16" id="features">
      <div className="mx-auto max-w-7xl px-4 sm:px-7">
        <div className="mb-8">
          <h2 className="text-[28px] font-semibold tracking-[-0.025em] text-[#09090B]">Built for repeatable prompt workflows</h2>
          <p className="mt-1.5 max-w-[720px] text-[15px] text-[#52525B]">
            Clean structure without IDE bloat &mdash; every feature serves editing, reuse, or safe deployment.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {capabilities.map((item) => (
            <div
              key={item.number}
              className="flex h-full flex-col rounded-[10px] border border-[#E4E4E7] bg-white p-5 transition-colors hover:border-[#D4D4D8]"
            >
              <div className="mb-3 font-mono text-xs text-[#4C1D95]">{item.number}</div>
              <h3 className="mb-2 text-[15px] font-semibold text-[#09090B]">{item.title}</h3>
              <p className="text-[13.5px] leading-[1.55] text-[#52525B]">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
