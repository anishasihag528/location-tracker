const socket = io();

if(navigator.geolocation){
    navigator.geolocation.watchPosition(
        (position) => {
        const {latitude, longitude} = position.coords;
        console.log(latitude, longitude);
        socket.emit("send-location", {latitude, longitude});
        },(error)=>{
           console.log(error);
        },{
            enableHighAccuracy: true,
            timeout: 5000,
             maximumAge: 0
        });
}

const map = L.map("map").setView([0,0],10);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "Sihag Projects"
}).addTo(map);

const markers ={};

socket.on("recieve-location",(data) => {
    const {id,latitude, longitude} = data;
    map.setView([latitude,longitude],16);

    if(markers[id]){
        markers[id].setLatlng([latitude,longitude])
    }else{
        markers[id] = L.marker([latitude,longitude]).addTo(map);
    }
});

socket.on("user-disconnect",(id)=>{
      if(markers[id]){
        map.removeLayer(markers[id]);
        delete markers[id];
      }
})
