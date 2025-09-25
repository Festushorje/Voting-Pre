// ==================
// Voting App with Paystack
// ==================

// Initial candidate data
const initialCandidates = [
  {id:'alex-j', name:'Alex Johnson', role:'Mr. Fresher', desc:'Computer Science student...', votes:45, img:'images/candidate sample number1.jpeg'},
  {id:'sarah-w', name:'Sarah Williams', role:'Mrs. Fresher', desc:'Business Administration...', votes:40, img:'images/candidate number 2.jpg'},
  {id:'michael-c', name:'Michael Chen', role:'Mr. Fresher', desc:'Engineering student...', votes:32, img:'images/candidate number 3.jpg'},
  {id:'emma-d', name:'Emma Davis', role:'Mrs. Fresher', desc:'Arts student...', votes:41, img:'images/candidate number 4.jpg'},
  {id:'clarl', name:'Emmly miles', role:'Mrs. Fresher', desc:'computer student...', votes:31, img:'images/1001989082.jpg'}
];

const STORAGE_KEY = 'fresher_voting_data_v1';

// Load data from localStorage
function loadData(){
  // Always overwrite with the latest candidates
  saveData(initialCandidates);
  return initialCandidates;
}


// Save data to localStorage
function saveData(data){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Format money
function formatMoney(n){ return '₦' + n.toLocaleString(); }

// Global variables for modal
let currentCandidate = null;
let voteQty = 1;
const pricePerVote = 100; // ₦100 per vote

// Render candidates and stats
function render(){
  const list = document.getElementById('candidates-list');
  list.innerHTML = '';
  const data = loadData();

  // Stats
  document.getElementById('stat-candidates').textContent = data.length;
  const totalVotes = data.reduce((s,c)=>s+c.votes,0);
  document.getElementById('stat-votes').textContent = totalVotes;


  // Candidate Cards
  data.forEach(candidate => {
    const card = document.createElement('article');
    card.className = 'card';

    const avatar = document.createElement('img');
    avatar.className = 'avatar';
    avatar.src = candidate.img || "https://via.placeholder.com/72";
    avatar.alt = candidate.name;

    const info = document.createElement('div');
    info.className = 'info';
    info.innerHTML = `
      <div class="role">${candidate.role}</div>
      <div class="name">${candidate.name}</div>
      <div class="desc">${candidate.desc}</div>
    `;

    const bottom = document.createElement('div');
    bottom.className = 'bottom';
    bottom.innerHTML = `<div class="votes">Current Votes: ${candidate.votes}</div>`;

    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.textContent = 'Vote for ' + candidate.name.split(' ')[0];
    btn.onclick = () => openModal(candidate);

    bottom.appendChild(btn);
    info.appendChild(bottom);

    card.appendChild(avatar);
    card.appendChild(info);

    list.appendChild(card);
  });
}

// Open modal
function openModal(candidate){
  currentCandidate = candidate;
  voteQty = 1;
  document.getElementById("modal-avatar").src = candidate.img || "https://via.placeholder.com/60";
  document.getElementById("modal-name").textContent = candidate.name;
  document.getElementById("modal-role").textContent = candidate.role;
  document.getElementById("vote-count").value = voteQty;
  document.getElementById("total-amount").textContent = "₦" + (voteQty * pricePerVote);
  document.getElementById("vote-modal").classList.remove("hidden");
}

// Close modal
function closeModal(){ document.getElementById("vote-modal").classList.add("hidden"); }

// Increase / Decrease votes
document.getElementById("increase").onclick = () => {
  voteQty++;
  document.getElementById("vote-count").value = voteQty;
  document.getElementById("total-amount").textContent = "₦" + (voteQty * pricePerVote);
};
document.getElementById("decrease").onclick = () => {
  if(voteQty > 1){
    voteQty--;
    document.getElementById("vote-count").value = voteQty;
    document.getElementById("total-amount").textContent = "₦" + (voteQty * pricePerVote);
  }
};

// Cancel buttons
document.getElementById("cancel-btn").onclick = closeModal;
document.getElementById("close-modal").onclick = closeModal;

// Pay & Vote using Paystack
document.getElementById("pay-btn").onclick = () => {
  let amount = voteQty * pricePerVote * 200; // Convert to kobo

  let handler = PaystackPop.setup({
    key: "pk_test_d3843443de04da89ab59f8f8a0159c442671365c", // <-- Replace with your Paystack PUBLIC KEY
    email: "Festushorjelade@gmail.com",       // TODO: Get real voter email
    amount: amount,
    currency: "NGN",
    ref: "vote-" + Date.now(),       // Unique reference
    callback: function(response){
      // ✅ Payment successful, add votes
      const all = loadData();
      const found = all.find(c => c.id === currentCandidate.id);
      if(found){
        found.votes += voteQty;
        saveData(all);
        render();
        closeModal();
        alert(`✅ Payment successful! You voted ${voteQty} time(s) for ${found.name}. Ref: ${response.reference}`);
      }
    },
    onClose: function(){
      alert("❌ Payment window closed. Vote not recorded.");
    }
  });

  handler.openIframe();
};


render();
