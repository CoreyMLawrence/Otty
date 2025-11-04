#!/usr/bin/env node
import { Command } from "commander";

import { runIngestCommand } from "./commands/ingest";
import { listCatalogEntries } from "./modules/catalog";
import { logger } from "./utils/logger";

const program = new Command();

program
  .name("otty-pipeline")
  .description("Otty ingestion toolkit for public-domain media")
  .version("0.1.0");

program
  .command("catalog")
  .description("List supported ingest catalog entries")
  .action(() => {
    const entries = listCatalogEntries();
    entries.forEach((entry) => {
      logger.info(`${entry.slug} – ${entry.title} (${entry.author})`);
    });
  });

program
  .command("ingest")
  .description("Ingest a supported public domain title")
  .requiredOption("--book <alias>", "Book alias (e.g. pride, carol)")
  .option("--text-source <url>", "Override Gutenberg text URL")
  .option("--audio-source <url>", "Override LibriVox source (advanced)")
  .option("--dry-run", "Download assets without persisting to Supabase", false)
  .option("--skip-audio", "Skip LibriVox fetch", false)
  .action(async (cmdOptions) => {
    const { book, textSource, audioSource, dryRun, skipAudio } = cmdOptions;
    try {
      await runIngestCommand({
        book,
        textSource,
        audioSource,
        dryRun,
        skipAudio,
      });
    } catch (error) {
      logger.error((error as Error).message);
      process.exitCode = 1;
    }
  });

program.parseAsync(process.argv);
