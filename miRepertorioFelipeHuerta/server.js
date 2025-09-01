import express from "express";
import fs from "fs";

const PORT = 1313; //  definimos el puerto

const app = express(); // Creamos la aplicación Express
app.listen(
  PORT,
  console.log(`¡Server on  http://localhost:${PORT}`)
);

app.use(express.json()); // middleware JSON

app.get("/", (req, res) => { // definimos ruta principal
  res.sendFile("index.html", { root: process.cwd() });
});

const readSongs = () => {    // funcion para leer el archivo JSON
  const data = fs.readFileSync("repertoire.json", "utf-8");
  return JSON.parse(data);

};

const saveSongs = (songs) => {  // funcion para guardar el archivo JSON
  fs.writeFileSync("repertoire.json", JSON.stringify(songs, null, 2));
};  

app.get("/songs", (req, res) => {  // endpoint para obtener todas las canciones
  res.json(readSongs());
});

app.post("/songs", (req, res) =>{ // endpoint para agregar una nueva cancion
  try {
    const song = req.body;
    if (!song.titulo || !song.artista || !song.tono) {
    return res.status(400).json({ error: "Faltan datos de la canción" });
  }
  const songs = readSongs();
  songs.push(song);
  saveSongs(songs);
  res.send("Agregado con exito");
  } catch (error) {
    res.status(500).send("Error en el servidor");
  }
})

app.delete("/songs/:id", (req, res) => { // endpoint para eliminar una cancion por id
  try {
    const id = req.params.id;
    const songs = readSongs();
    const filteredSongs = songs.filter((song) => song.id != id);
     if (filteredSongs.length === songs.length) {
      return res.status(404).send("Canción no encontrada");
    }
    saveSongs(filteredSongs);
    res.send("Canción eliminada con éxito");
  } catch (error) {
    res.status(500).send("Error en el servidor");
  }
});

app.put("/songs/:id", (req, res) => { // endpoint para actualizar una cancion por id
  try {
    const id = req.params.id;
    const updatedSong = req.body;
    const songs = readSongs();
    const songIndex = songs.findIndex((song) => song.id == id);
    if (songIndex === -1) {
      return res.status(404).send("Canción no encontrada");
    }
    songs[songIndex] = { ...songs[songIndex], ...updatedSong };
    saveSongs(songs);
    res.send("Canción actualizada con éxito");
  } catch (error) {
    res.status(500).send("Error en el servidor");
  }
});
