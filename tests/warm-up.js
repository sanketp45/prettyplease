// Next.js builds a page the first time it is asked for, and may reload the ones that are open. So ask for each first.
export default async ({ metadata }) => {
  for (const site of metadata.next) for (const page of ["/", "/tailwind", "/sass"]) await (await fetch(site + page)).text();
};
