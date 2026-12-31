import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { skemaUnit } from './lib/skema.ts';

const unit = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/unit', generateId: ({ data }) => String(data.id) }),
  schema: skemaUnit,
});

export const collections = { unit };
