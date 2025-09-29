// Salvar dados no localStorage
function saveData() {
  const data = {
    todo: document.querySelector("#To_Do_List ul").innerHTML,
    goals: document.querySelector("#Goals_For_Today ul").innerHTML,
    notes: document.querySelector("#Notes textarea").value,
    tomorrow: document.querySelector("#For_Tomorrow textarea").value,
    schedule: Array.from(document.querySelectorAll("#Schedule_For_Today table input"))
                  .map(input => input.value)
  };
  localStorage.setItem("dailyPlanner", JSON.stringify(data));
}

// Carregar dados do localStorage
function loadData() {
  const saved = JSON.parse(localStorage.getItem("dailyPlanner"));
  if (!saved) return;

  document.querySelector("#To_Do_List ul").innerHTML = saved.todo;
  document.querySelector("#Goals_For_Today ul").innerHTML = saved.goals;
  document.querySelector("#Notes textarea").value = saved.notes;
  document.querySelector("#For_Tomorrow textarea").value = saved.tomorrow;

  const scheduleInputs = document.querySelectorAll("#Schedule_For_Today table input");
  scheduleInputs.forEach((input, i) => input.value = saved.schedule[i] || "");

  attachCheckboxEvents();
}

// ======= Tarefas e Metas =======

// Cria uma nova linha de item (tarefa ou meta)
function createListItem(text) {
  const li = document.createElement("li");
  li.innerHTML = `<input type="checkbox"> ${text}`;
  return li;
}

// Adiciona item via modal com botões OK e Cancel
function addItemModal(sectionId, title) {
  // Criar modal
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.style.display = "flex";

  // Conteúdo do modal
  const box = document.createElement("div");
  box.className = "modal-content";
  box.innerHTML = `
    <span class="close">&times;</span>
    <h3>${title}</h3>
    <input type="text" placeholder="Digite aqui..." id="modalInput">
    <div class="buttons">
      <button class="modal-ok">OK</button>
      <button class="modal-cancel">Cancelar</button>
    </div>
  `;

  modal.appendChild(box);
  document.body.appendChild(modal);

  const input = box.querySelector("#modalInput");
  const okBtn = box.querySelector(".modal-ok");
  const cancelBtn = box.querySelector(".modal-cancel");
  const closeBtn = box.querySelector(".close");

  input.focus();

  // Função para fechar modal
  function closeModal() {
    modal.remove();
  }

  // Event Listeners
  closeBtn.addEventListener("click", closeModal);
  
  cancelBtn.addEventListener("click", closeModal);

  okBtn.addEventListener("click", () => {
    const value = input.value.trim();
    if (value) {
      const ul = document.querySelector(`#${sectionId} ul`);
      const li = createListItem(value);
      ul.appendChild(li);
      attachCheckboxEvents();
      saveData();
    }
    closeModal();
  });

  // Fechar modal ao clicar fora
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Fechar com ESC
  document.addEventListener("keydown", function escHandler(e) {
    if (e.key === "Escape") {
      closeModal();
      document.removeEventListener("keydown", escHandler);
    }
  });
}

// ======= Checkboxes =======
function attachCheckboxEvents() {
  document.querySelectorAll("#To_Do_List input[type=checkbox], #Goals_For_Today input[type=checkbox]")
    .forEach(chk => {
      // Remove event listeners anteriores para evitar duplicação
      chk.replaceWith(chk.cloneNode(true));
    });

  document.querySelectorAll("#To_Do_List input[type=checkbox], #Goals_For_Today input[type=checkbox]")
    .forEach(chk => {
      chk.onchange = () => {
        if (chk.checked) {
          // Adiciona efeito visual antes de remover
          chk.parentElement.style.opacity = "0.7";
          chk.parentElement.style.textDecoration = "line-through";
          
          setTimeout(() => {
            chk.parentElement.remove();
            saveData();
          }, 300);
        }
      };
    });
}

// ======= Inicialização =======
document.addEventListener("DOMContentLoaded", () => {
  loadData();

  // Event listeners para salvar automaticamente
  document.querySelectorAll("textarea, #Schedule_For_Today table input")
    .forEach(el => el.addEventListener("input", saveData));

  // Criar botões de adicionar para cada seção
  const addButtons = [
    { sectionId: "To_Do_List", title: "Nova Tarefa" },
    { sectionId: "Goals_For_Today", title: "Nova Meta" }
  ];

  addButtons.forEach(({ sectionId, title }) => {
    const section = document.querySelector(`#${sectionId}`);
    
    // Verificar se o botão já existe
    if (section.querySelector("button")) return;
    
    const btn = document.createElement("button");
    btn.textContent = "+";
    btn.setAttribute("aria-label", `Adicionar ${title.toLowerCase()}`);
    
    // Estilos inline para garantir posicionamento correto
    btn.style.position = "absolute";
    btn.style.top = "15px";
    btn.style.right = "15px";
    btn.style.background = "#1e70ff";
    btn.style.color = "white";
    btn.style.border = "none";
    btn.style.borderRadius = "50px";
    btn.style.padding = "10px 20px";
    btn.style.cursor = "pointer";
    btn.style.fontSize = "18px";
    btn.style.fontWeight = "bold";
    btn.style.zIndex = "10";
    
    btn.onclick = () => addItemModal(sectionId, title);
    section.style.position = "relative"; // Garantir que o botão seja posicionado corretamente
    section.appendChild(btn);
  });

  attachCheckboxEvents();

  // Adicionar funcionalidade de enter no modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && document.querySelector(".modal")) {
      document.querySelector(".modal-ok")?.click();
    }
  });
});

// ======= Utilitários =======
function clearAllData() {
  if (confirm("Tem certeza que deseja limpar todos os dados?")) {
    localStorage.removeItem("dailyPlanner");
    location.reload();
  }
}

// Função para exportar dados
function exportData() {
  const data = localStorage.getItem("dailyPlanner");
  if (!data) {
    alert("Nenhum dado para exportar!");
    return;
  }
  
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "daily-planner-backup.json";
  a.click();
  URL.revokeObjectURL(url);
}

// Função para importar dados
function importData(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      localStorage.setItem("dailyPlanner", JSON.stringify(data));
      location.reload();
    } catch (error) {
      alert("Erro ao importar arquivo. Verifique se é um backup válido.");
    }
  };
  reader.readAsText(file);
}