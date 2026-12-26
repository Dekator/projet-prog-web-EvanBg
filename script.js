const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const game = document.getElementById("game");
const playerElement = document.getElementById("player");

let gameOver = false;

const player = {
    x: 180,
    y: 400,
    width: 60,
    height: 60,
    pos: 0
};
const crs = [];

let timerspawn = 0;
let timer = 0;
let timerspe = 0;
let timerattaque = 0;
let previousFrameTime = 0;
const keysPressed = new Set();
const playerSpeed = 300;

let Pleinecran = false;

let son = new Audio('assets/sonchill.mp3');
let wasted = new Audio('assets/wasted.mp3');
let chargez = new Audio('assets/chargez.mp3');

let attaque = false;
let attaqueEnCours= false;




document.addEventListener("keydown", function(event) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        keysPressed.add(event.key);
        event.preventDefault();
    }
});

document.addEventListener("keyup", function(event) {
    keysPressed.delete(event.key);
});

document.getElementById("sonslider").addEventListener("input", function() {
    const volume = this.value / 100;
    son.volume = volume;
    chargez.volume = volume;
    wasted.volume = volume;
});



/*faire l'update de tout tout le temps*/

function updatePlayerPosition() {
    const gameRect = game.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    const scaleX = canvas.clientWidth / canvas.width;
    const scaleY = canvas.clientHeight / canvas.height;

    playerElement.style.left = `${canvasRect.left - gameRect.left + canvas.clientLeft + player.x * scaleX}px`;
    playerElement.style.top = `${canvasRect.top - gameRect.top + canvas.clientTop + player.y * scaleY}px`;
    playerElement.style.width = `${player.width * scaleX}px`;
    playerElement.style.height = `${player.height * scaleY}px`;
}

function updateCRSPosition(unCRS) {
    const gameRect = game.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    const scaleX = canvas.clientWidth / canvas.width;
    const scaleY = canvas.clientHeight / canvas.height;

    unCRS.element.style.left = `${canvasRect.left - gameRect.left + canvas.clientLeft + unCRS.x * scaleX}px`;
    unCRS.element.style.top = `${canvasRect.top - gameRect.top + canvas.clientTop + unCRS.y * scaleY}px`;
    unCRS.element.style.width = `${60 * scaleX}px`;
    unCRS.element.style.height = `${60 * scaleY}px`;
}

function updateGamePositions() {
    
    updatePlayerPosition();
    crs.forEach(updateCRSPosition);
}

function updateGame(timestamp) {
    const deltaTime = previousFrameTime
        ? Math.min(timestamp - previousFrameTime, 100)
        : 0;
    previousFrameTime = timestamp;

    if (!gameOver) {
        movePlayer(deltaTime);
        timerattaque += deltaTime;
        
        
        if(!(attaqueEnCours)){
            timerspawn += deltaTime;
            timer += deltaTime;
            timerspe += deltaTime;
            if (timerspawn >= 300) {
                creerCRS();
                timerspawn -= 300;
            }

            while (timer >= 50 && !gameOver) {
                deplacerNormalCRS();
                timer -= 50;
            }

            if(timerspe >= 10000){
                for(let i=0;i<30,i++;){
                    creerCRS;
                }
                chargerBloc();
                attaqueEnCours=true;
                timerattaque=0;
                timer=0;
                timerspawn=0;
                attaque=true;
                timerspe -= 10000;
                son.pause();
                chargez.play()
            }
        }
        else{
            if(timerattaque >= 5000){
                attaqueEnCours=false;
                chargez.currentTime=0;
                chargez.pause();
                son.play()
            }
            if((attaqueEnCours) && (timerattaque>= 1500) && attaque) {
                
                attaque=false;
                timer=0;
            }
            else if(!attaque){
                timer += deltaTime;
                while (timer >= 50 && !gameOver) {
                    deplacerNormalCRS();
                    timer -= 50;
                }
            }
            
        }

        
    }
    else{
        console.log("Game Over");
    }

    requestAnimationFrame(updateGame);
}

/*les collisions*/
function collision(a, b) {
    return a.x < b.x + b.width - (b.width/2)&&
           a.x + a.width - (a.width/2) > b.x &&
           a.y < b.y + b.height - (b.height/2) &&
           a.y + a.height - (a.height/2) > b.y;
}


/* le joueur*/

function movePlayer(deltaTime) {
    let direction = 0;
    if (keysPressed.has("ArrowLeft")) direction -= 1;
    if (keysPressed.has("ArrowRight")) direction += 1;

    if (direction === 0) return;

    player.x += direction * playerSpeed * deltaTime / 1000;
    player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
    updatePlayerPosition();
}



/* les CRS */

function creerCRS() {

    const imageCRS = document.createElement("img");
    imageCRS.src = "images/crs.gif";


    const unCRS = {
        element: imageCRS,
        x: Math.random() * (canvas.width - 60),
        y: 0,
        vitesse: 80
    };

    Object.assign(imageCRS.style, {
        position: "absolute",
        pointerEvents: "none"
    });

    game.appendChild(imageCRS);
    crs.push(unCRS);
    updateCRSPosition(unCRS);

}

function deplacerNormalCRS() {
    for (const unCRS of crs) {
        unCRS.y += unCRS.vitesse * 50 / 1000;
        updateCRSPosition(unCRS);
        if (unCRS.y > canvas.height-60) {
            game.removeChild(unCRS.element);
            crs.splice(crs.indexOf(unCRS), 1);
        }
        if (collision(player, {
            x: unCRS.x,
            y: unCRS.y,
            width: 60,
            height: 60
        })) {
            gameOver = true;
            son.pause();
            wasted.volume = 1;
            wasted.play();
            animationFin();
            console.log("You were caught!");
            return;
        }
    }
}

function animationFin() {

    const image = document.createElement("img");
    image.src = `images/wasted.gif?restart=${Date.now()}`;
    
    Object.assign(image.style, {
        position: "absolute",
        left: "0%",
        top: "0%",
        pointerEvents: "none",
        height: "100%",
        width: "100%"
    });

    game.appendChild(image);

    setTimeout(() => {
        game.removeChild(image);
        boutonFin();
    }, 4000);

    animrand = Math.floor(Math.random() * 4);
    console.log(animrand);
    for (const unCRS of crs) {
        unCRS.element.src = "images/danse"+animrand+".gif";    
    }

    
}

function deplacerfluide(element, depart, arrivee, duree) {
  let debut = null;

  function etape(maintenant) {
    if (debut === null) debut = maintenant;
    const t = duree > 0 ? Math.min((maintenant - debut) / duree, 1) : 1; // de 0 à 1
    element.x = depart.x + (arrivee.x - depart.x) * t;
    element.y = depart.y + (arrivee.y - depart.y) * t;
    updateCRSPosition(element);
    if (t < 1) requestAnimationFrame(etape);
  }

  requestAnimationFrame(etape);
}

function chargerBloc() {

    position = Math.floor(Math.random() * 3);

    for (const unCRS of crs) {
        if(position == 0) {
            deplacerfluide(unCRS,  {x : unCRS.x, y : unCRS.y}, {x : Math.floor(Math.random() * 650), y : 50}, 1000)
        }
        else if(position == 1){
            deplacerfluide(unCRS,  {x : unCRS.x, y : unCRS.y}, {x : Math.floor(Math.random() * 600) + 200, y : 50}, 1000)
        }
        else if(position == 2){
            let pos2 = Math.floor(Math.random() * 2);
            if(pos2==0){
                deplacerfluide(unCRS,  {x : unCRS.x, y : unCRS.y}, {x : Math.floor(Math.random() * 200), y : 50}, 1000)
            }
            else{
                deplacerfluide(unCRS,  {x : unCRS.x, y : unCRS.y}, {x : Math.floor(Math.random() * 400) + 400 * position, y : 50}, 1000)
            }
        }
        else if(position == 3){
            let pos2 = Math.floor(Math.random() * 2);
            if(pos2==0){
                deplacerfluide(unCRS,  {x : unCRS.x, y : unCRS.y}, {x : Math.floor(Math.random() * 400), y : 50}, 1000)
            }
            else{
                deplacerfluide(unCRS,  {x : unCRS.x, y : unCRS.y}, {x : Math.floor(Math.random() * 200) + 600 * position, y : 50}, 1000)
            }
        }
    }
}




/* boutons spéciaux */

function boutonFin() {
    if (document.getElementById("fin")) return;

    const button = document.createElement("button");
    button.id = "fin";
    button.type = "button";
    button.textContent = "Attrapé ! Rejouer ?";
    button.className = "boutonSwag";
    button.addEventListener("click", () => restartGame());

    game.appendChild(button);
}

function restartGame() {

    gameOver = false;
    document.getElementById("fin")?.remove();
    player.x = 180;
    player.y = 400;
    updatePlayerPosition();

    for (const unCRS of crs) {
        game.removeChild(unCRS.element);
    }
    crs.length = 0;

    timerspawn = 0;
    timer = 0;
    timerspe = 0;
    timerattaque=0;
    attaqueEnCours=false;
    attaque=false;
    son.currentTime = 0;
    son.play();
}


function OuvrirFermer() {

    if(Pleinecran) {
        closeFullscreen();
        Pleinecran = false;
    }
    else {
        openFullscreen();
        Pleinecran = true;
    }

}

function openFullscreen() {
    if (game.requestFullscreen) {
        game.requestFullscreen();
    } else if (game.webkitRequestFullscreen) {
        game.webkitRequestFullscreen();
    } else if (game.msRequestFullscreen) {
        game.msRequestFullscreen();
    }
}

function closeFullscreen() {
    if (document.exitFullscreen) {
        document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
    } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
    }
}

/*start*/

function start() {
    document.getElementById("start")?.remove();
    window.addEventListener("blur", () => keysPressed.clear());
    document.addEventListener("fullscreenchange", updateGamePositions);
    window.addEventListener("resize", updateGamePositions);
    updateGamePositions();
    requestAnimationFrame(updateGame);
    son.play();
}

