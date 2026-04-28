function toggleDark(){
    document.body.classList.toggle("dark-mode");
}

function showToast(message){
    const toast = document.getElementById("toast");
    toast.innerText = message;
    toast.style.display = "block";

    setTimeout(()=>{
        toast.style.display = "none";
    },3000);
}

/* Real-time simulation */
setInterval(()=>{
    fetch('/')
    .then(res => console.log("Auto refresh simulated"))
},10000);