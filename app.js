const express = require("express");
const socketio = require("socket.io");
const path = require("path");
const http = require("http");

const app = express();

const server = http.createServer(app);
const io = socketio(server);

app.set("veiw engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));

io.on("connection", function(socket){
    socket.on("send-location",function(data){
        io.emit("recieve-location",{id:socket.id, ...data});
    })

    socket.on("disconnect",function(){
        io.emit("user-disconnect",socket.id);
    })
    console.log("a user connected");
})

app.get("/", function (req, res){
    res.render("index.ejs");
})

server.listen(4000);