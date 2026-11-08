const pok1 = document.getElementById('pokemon1')
const pok2 = document.getElementById('pokemon2')
const form = document.getElementById('battle-form')
const messagearea = document.getElementById('message-area')
const battlelog = document.getElementById('battle-log')
const clearall = document.getElementById('clear-all')
let battlecount = document.getElementById('battle-count')

let totalbattles = 0



form.addEventListener("submit", async (event) => {
	event.preventDefault();

	const pokemon1 = pok1.value.trim().toLowerCase();
	const pokemon2 = pok2.value.trim().toLowerCase();

	if (!pokemon1 || !pokemon2) {
		messagearea.textContent = 'Please enter a name for each Pokemon.';
		return;
	}

	if (pokemon1 === pokemon2) {
		messagearea.textContent = 'Please enter two unique Pokemon.';
		return;
	}

	try {
		const [try1, try2] = await Promise.allSettled([
			fetch(`https://pokeapi.co/api/v2/pokemon/${pokemon1}`),
			fetch(`https://pokeapi.co/api/v2/pokemon/${pokemon2}`)
		]
		);

		if (!try1.value.ok && !try2.value.ok) {
			messagearea.textContent=`Could not find ${pokemon1} or ${pokemon2}`
		}
		if (!try1.value.ok) {
			messagearea.textContent=`Could not find ${pokemon1}`;
			return;
		} if (!try2.value.ok) {
			messagearea.textContent=`Could not find ${pokemon2}`;
			return;
		}

		const p1 = await try1.value.json();
		const p2 = await try2.value.json();

		messagearea.textContent = '';

		createBattle(p1, p2);
	} catch (err) {
		messagearea.textContent = "PokeAPI could not be reached."
	}

	pok1.value = ''
	pok2.value = ''
});


function createBattle(p1, p2) {
	const stat1 = p1.stats.reduce((sum, stat)=> sum + stat.base_stat, 0);
	const stat2 = p2.stats.reduce((sum, stat)=> sum + stat.base_stat, 0);

	const type1 = p1.types.map(type => type.type.name).join(',');
	const type2 = p2.types.map(type => type.type.name).join(',');

	let p1wins = false;
	let p2wins = false;
	let result = "";

	if (stat1>stat2) {
		result = `${p1.name} wins!`;
		p1wins = true; 
	} else if (stat1 < stat2) {
		result = `${p2.name} wins!`;
		p2wins = true;
	} else {
		result = "It's a tie!";
	}

	function pokeBlock(data, types, stats, winner) {
		const div = document.createElement("div");

		const img = document.createElement("img");
		img.src = data.sprites.front_default;
		img.alt = data.name;

		const heading = document.createElement('h4');
		heading.textContent = data.name;

		if (winner) {
			heading.style.color = "green";
		}

		const typetext = document.createElement('p');
		typetext.textContent = `Type: ${types}`;

		const statstext = document.createElement('p');
		statstext.textContent = `Total stats: ${stats}`;

		div.append(img, heading, typetext, statstext);
		return div;
	}

	const card = document.createElement('div');
	card.className = "battle-card";

	const container = document.createElement('div');
	container.className = "pokemon-container"

	const resulttext = document.createElement('h3');
	resulttext.textContent = result;

	const removebutton = document.createElement('button');
	removebutton.textContent= "Remove";
	removebutton.addEventListener('click', () =>{
		card.remove();
		totalbattles--;
		updatecount();
		messagearea.textContent='';
	});

	card.appendChild(removebutton);

	totalbattles++;
	updatecount();

	card.appendChild(resulttext);
	container.appendChild(pokeBlock(p1, type1, stat1, p1wins));
	container.appendChild(pokeBlock(p2, type2, stat2, p2wins));
	card.appendChild(container);

	battlelog.prepend(card);
}

function updatecount() {
	if (totalbattles === 1){
		battlecount.textContent = `${totalbattles} battle`
	} else {
		battlecount.textContent = `${totalbattles} battles`}
}

clearall.addEventListener('click', () => {
		battlelog.innerHTML = '';
		messagearea.textContent= '';
		totalbattles=0;
		updatecount();
	});