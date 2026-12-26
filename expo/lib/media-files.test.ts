import { expect, test } from "bun:test";

import { isAudioName, nameFromUri, sortEntries, trackTitle } from "./media-files";

test("only audio files count as music", () => {
  expect(isAudioName("01 - Estrada.MP3")).toBe(true);
  expect(isAudioName("faixa.flac")).toBe(true);
  expect(isAudioName("capa.jpg")).toBe(false);
  expect(isAudioName("filme.mp4")).toBe(false);
  expect(isAudioName(".mp3")).toBe(false);
});

test("names come from the drive's document address", () => {
  expect(nameFromUri("content://com.android.externalstorage.documents/tree/1A2B-3C4D%3A/document/1A2B-3C4D%3AMusicas%2FSertanejo%2F02%20Caminho.mp3")).toBe("02 Caminho.mp3");
  expect(nameFromUri("content://com.android.externalstorage.documents/tree/1A2B-3C4D%3AMusicas")).toBe("Musicas");
  expect(nameFromUri("content://com.android.externalstorage.documents/tree/1A2B-3C4D%3A")).toBe("1A2B-3C4D");
});

test("the title drops the extension", () => {
  expect(trackTitle("02 Caminho.mp3")).toBe("02 Caminho");
  expect(trackTitle("sem extensao")).toBe("sem extensao");
});

test("folders come first and numbers count in order", () => {
  const sorted = sortEntries([
    { uri: "c", name: "10 faixa.mp3", folder: false },
    { uri: "a", name: "2 faixa.mp3", folder: false },
    { uri: "b", name: "Zeca", folder: true },
  ]);
  expect(sorted.map((entry) => entry.name)).toEqual(["Zeca", "2 faixa.mp3", "10 faixa.mp3"]);
});

import { groupAlbums, packIndex, type Track, unpackIndex } from "./media-files";

const library: Track[] = [
  { uri: "u/sertanejo/2.mp3", name: "2.mp3", folderUri: "u/sertanejo", folderName: "Sertanejo" },
  { uri: "u/gospel/1.mp3", name: "1.mp3", folderUri: "u/gospel", folderName: "Gospel" },
  { uri: "u/sertanejo/10.mp3", name: "10.mp3", folderUri: "u/sertanejo", folderName: "Sertanejo" },
];

test("each folder with music is one album, in name order, holding only its own tracks", () => {
  const albums = groupAlbums(library);
  expect(albums.map((album) => album.name)).toEqual(["Gospel", "Sertanejo"]);
  expect(albums[1].tracks.map((track) => track.name)).toEqual(["2.mp3", "10.mp3"]);
});

test("the saved library comes back identical, and a broken one reads as empty", () => {
  expect(unpackIndex(JSON.parse(JSON.stringify(packIndex(library))))).toEqual(library);
  expect(packIndex(library).folders.length).toBe(2);
  expect(unpackIndex({ nope: true })).toEqual([]);
  expect(unpackIndex(null)).toEqual([]);
});

test("the cover of a folder is the picture named like one, otherwise its first picture", () => {
  const { pickCover } = require("./media-files");
  const file = (name: string) => ({ name });
  expect(pickCover([file("01.mp3"), file("foto.png"), file("Cover.JPG")])).toEqual(file("Cover.JPG"));
  expect(pickCover([file("b.jpg"), file("AlbumArtSmall.jpg")])).toEqual(file("AlbumArtSmall.jpg"));
  expect(pickCover([file("b.jpg"), file("a.webp")])).toEqual(file("a.webp"));
  expect(pickCover([file("01.mp3"), file("notas.txt")])).toBeUndefined();
});
