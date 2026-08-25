# Genshin Impact Pull Counter Desklet

A small Cinnamon desklet for keeping track of wish pity in Genshin Impact.

I originally created this as a personal project, but decided to publish it because there is relatively little documentation and example code available for Cinnamon desklets. The more working examples available online, the easier it becomes for others to learn how desklets work and create their own.

## Features

The desklet displays two counters, each ranging from `00` to `90`:

- A permanent-wish counter styled after Diluc
- A character-wish counter styled after Sangonomiya Kokomi

Each counter has three controls:

- `+1` — increase the counter
- `-1` — decrease the counter
- `Reset` — return the counter to `00`

The counters can be used to track how many wishes you have made while approaching the guaranteed five-star pity threshold.

## Purpose

This is a simple manual counter. It does not connect to Genshin Impact, read wish history, or interact with the game in any way. This avoids any type of detection and autobans.

## Disclaimer

This is an unofficial fan-made project and is not affiliated with or endorsed by HoYoverse.

The Diluc and Sangonomiya Kokomi artwork included in this project is fan art. Genshin Impact, its characters, names, and related intellectual property belong to their respective creators and rights holders.

## Usage

Put the `genshin-pull-counters@franz491` folder (whole) inside `~/.local/share/cinnamon/desklets`. Open the "Desklet" app, click on it, and click the plus button on the bottom.
