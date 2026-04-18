// app.js - Logica UI e Controller BN

const app = {
    currentRecipeId: null,
    currentEditingId: null,
    currentImageBase64: null,

    init: function() {
        this.cacheDOM();
        this.bindEvents();
        this.renderHome();
        this.addIngredientRow();
    },

    cacheDOM: function() {
        // Views
        this.viewHome = document.getElementById('view-home');
        this.viewAdd = document.getElementById('view-add');
        this.viewRecipe = document.getElementById('view-recipe');

        // Home & Search
        this.recipeList = document.getElementById('recipe-list');
        this.emptyState = document.getElementById('empty-state');
        this.fabAdd = document.getElementById('fab-add-recipe');
        this.searchInput = document.getElementById('searchInput');

        // FAB Menu
        this.fabContainer = document.getElementById('fab-container');
        this.fabAdd = document.getElementById('fab-add-recipe');
        this.fabIcon = document.getElementById('fab-icon');
        this.fabMiniImport = document.getElementById('fab-mini-import');
        this.fabMiniCreate = document.getElementById('fab-mini-create');
        
        // Import View
        this.viewImport = document.getElementById('view-import');
        this.importTextArea = document.getElementById('import-text-area');
        this.btnAnalyzeText = document.getElementById('btn-analyze-text');

        // Add Recipe Form
        this.btnAddIngredient = document.getElementById('btn-add-ingredient');
        this.btnSaveRecipe = document.getElementById('btn-save-recipe');
        this.ingredientsContainer = document.getElementById('ingredients-container');
        this.formTitle = document.getElementById('add-recipe-title');
        this.recipeInstructionsInput = document.getElementById('recipe-instructions');
        
        // Immagini
        this.imageInput = document.getElementById('recipe-image-input');
        this.imagePreviewBox = document.getElementById('image-preview-box');
        this.imagePreviewImg = document.getElementById('recipe-image-preview');
        this.imagePreviewText = document.getElementById('image-preview-text');
        this.btnGenerateImg = document.getElementById('btn-generate-img');
        
        // Recipe Detail View
        this.detailTitle = document.getElementById('detail-title');
        this.detailCategory = document.getElementById('detail-category');
        this.currentServings = document.getElementById('current-servings');
        this.btnDecreaseServings = document.getElementById('btn-decrease-servings');
        this.btnIncreaseServings = document.getElementById('btn-increase-servings');
        this.detailIngredients = document.getElementById('detail-ingredients');
        this.btnDeleteRecipe = document.getElementById('btn-delete-recipe');
        this.btnEditRecipe = document.getElementById('btn-edit-recipe');
        this.detailHeroImg = document.getElementById('detail-hero-img');
        this.detailInstructionsContainer = document.getElementById('detail-instructions-container');
        this.detailInstructionsList = document.getElementById('detail-instructions');
    },

    bindEvents: function() {
        // FAB Toggle
        this.fabAdd.addEventListener('click', () => {
            this.fabAdd.classList.toggle('open');
            this.fabContainer.classList.toggle('open');
            if (this.fabAdd.classList.contains('open')) {
                this.fabIcon.textContent = 'add'; // il CSS ruota a 45 gradi
                this.fabMiniCreate.classList.add('show');
                this.fabMiniImport.classList.add('show');
            } else {
                this.fabIcon.textContent = 'add';
                this.fabMiniCreate.classList.remove('show');
                this.fabMiniImport.classList.remove('show');
            }
        });
        
        // Chiudi il FAB se clicchi fuori
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#fab-container') && this.fabAdd.classList.contains('open')) {
                this.fabAdd.classList.remove('open');
                this.fabContainer.classList.remove('open');
                this.fabMiniCreate.classList.remove('show');
                this.fabMiniImport.classList.remove('show');
            }
        });

        this.fabMiniCreate.addEventListener('click', () => {
            this.fabAdd.classList.remove('open');
            this.fabContainer.classList.remove('open');
            this.fabMiniCreate.classList.remove('show');
            this.fabMiniImport.classList.remove('show');
            this.currentEditingId = null;
            this.resetForm();
            this.navigate('add');
        });

        this.fabMiniImport.addEventListener('click', () => {
            this.fabAdd.classList.remove('open');
            this.fabContainer.classList.remove('open');
            this.fabMiniCreate.classList.remove('show');
            this.fabMiniImport.classList.remove('show');
            this.importTextArea.value = '';
            this.navigate('import');
        });

        this.btnAnalyzeText.addEventListener('click', () => this.analyzeText());

        // Form
        this.btnAddIngredient.addEventListener('click', () => this.addIngredientRow());
        this.btnSaveRecipe.addEventListener('click', () => this.saveRecipe());

        // Immagini
        this.imageInput.addEventListener('change', (e) => this.handleImageUpload(e));
        this.btnGenerateImg.addEventListener('click', () => this.generateAutoImage());

        // Search
        this.searchInput.addEventListener('input', (e) => this.renderHome(e.target.value));

        // Stepper in Recipe Detail
        this.btnDecreaseServings.addEventListener('click', () => this.handleStepperInput(-1));
        this.btnIncreaseServings.addEventListener('click', () => this.handleStepperInput(1));

        // Edit / Delete
        this.btnDeleteRecipe.addEventListener('click', () => this.deleteCurrentRecipe());
        this.btnEditRecipe.addEventListener('click', () => this.editCurrentRecipe());
    },

    navigate: function(viewId) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        
        if (viewId === 'home') {
            this.viewHome.classList.add('active');
            this.renderHome(this.searchInput.value);
        } else if (viewId === 'add') {
            this.viewAdd.classList.add('active');
            if (!this.currentEditingId) {
                this.formTitle.textContent = "Nuova Ricetta";
            } else {
                this.formTitle.textContent = "Modifica Ricetta";
            }
        } else if (viewId === 'recipe') {
            this.viewRecipe.classList.add('active');
        } else if (viewId === 'import') {
            this.viewImport.classList.add('active');
        }
    },

    // ==========================================
    // HOME VIEW (CON FILTRO INGREDIENTI E GRIGLIA)
    // ==========================================
    renderHome: function(filterText = '') {
        const recipes = DB.getRecipes();
        this.recipeList.innerHTML = '';
        
        const lowerFilter = filterText.toLowerCase();
        
        const filtered = recipes.filter(r => {
            const matchTitle = r.title.toLowerCase().includes(lowerFilter);
            const matchCategory = r.category.toLowerCase().includes(lowerFilter);
            const matchIngredients = r.ingredients.some(ing => ing.name.toLowerCase().includes(lowerFilter));
            return matchTitle || matchCategory || matchIngredients;
        });

        if (filtered.length === 0) {
            this.recipeList.appendChild(this.emptyState);
            this.emptyState.style.display = 'flex';
        } else {
            this.emptyState.style.display = 'none';
            
            filtered.forEach(recipe => {
                const card = document.createElement('div');
                card.className = 'recipe-card';
                
                let imgHtml = '';
                if (recipe.image) {
                    imgHtml = `<img src="${recipe.image}" class="recipe-card-img" alt="${recipe.title}">`;
                } else {
                    imgHtml = `<div class="recipe-card-img" style="display:flex; align-items:center; justify-content:center;"><span class="material-icons-round" style="font-size: 48px; color:#ccc;">restaurant</span></div>`;
                }

                card.innerHTML = `
                    ${imgHtml}
                    <div class="recipe-card-content">
                        <div class="recipe-card-title">${recipe.title}</div>
                        <div class="recipe-card-category">
                            ${recipe.category} • ${recipe.originalServings} px
                        </div>
                    </div>
                `;
                card.addEventListener('click', () => this.openRecipe(recipe.id));
                this.recipeList.appendChild(card);
            });
        }
    },

    // ==========================================
    // ADD RECIPE VIEW
    // ==========================================
    addIngredientRow: function(name = '', qty = '', unit = '') {
        const row = document.createElement('div');
        row.className = 'ingredient-row';
        row.innerHTML = `
            <input type="text" class="ing-name" placeholder="Ingrediente" value="${name}" required>
            <input type="number" class="ing-qty" placeholder="Q.tà" min="0" step="0.1" value="${qty}" required>
            <input type="text" class="ing-unit" placeholder="Unità" value="${unit}" required>
            <button class="icon-button remove-ing-btn" onclick="this.parentElement.remove()">
                <span class="material-icons-round">close</span>
            </button>
        `;
        this.ingredientsContainer.appendChild(row);
    },

    resetForm: function() {
        document.getElementById('recipe-title').value = '';
        document.getElementById('recipe-category').value = '';
        document.getElementById('recipe-servings').value = '';
        this.ingredientsContainer.innerHTML = '';
        this.recipeInstructionsInput.value = '';
        this.addIngredientRow();
        
        // Reset Immagine
        this.currentImageBase64 = null;
        this.imagePreviewImg.src = '';
        this.imagePreviewImg.style.display = 'none';
        this.imagePreviewText.style.display = 'flex';
        this.imageInput.value = '';
    },

    // --- Gestione Immagini ---
    handleImageUpload: function(e) {
        const file = e.target.files[0];
        if (!file) return;

        this.imagePreviewText.innerHTML = "Comprimendo...";
        
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 800;
                let width = img.width;
                let height = img.height;

                if (width > MAX_WIDTH) {
                    height = Math.round((height * MAX_WIDTH) / width);
                    width = MAX_WIDTH;
                }

                // Per renderlo quadrato perfetto nel DB, potremmo ritagliare. 
                // Lo lasciamo normale e i CSS si occupano dell'aspect-ratio 1:1 (object-fit: cover)
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
                this.setPreviewImage(dataUrl);
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    },

    setPreviewImage: function(base64Str) {
        this.currentImageBase64 = base64Str;
        this.imagePreviewImg.src = base64Str;
        this.imagePreviewImg.style.display = 'block';
        this.imagePreviewText.style.display = 'none';
    },

    generateAutoImage: async function() {
        const title = document.getElementById('recipe-title').value.trim();
        if (!title) {
            alert("Inserisci prima il Titolo della ricetta per generare l'immagine!");
            return;
        }

        this.imagePreviewText.style.display = 'flex';
        this.imagePreviewImg.style.display = 'none';
        this.imagePreviewText.innerHTML = "<span class='material-icons-round'>hourglass_empty</span> Generazione...";

        const prompt = encodeURIComponent(`Professional food photography of ${title}, highly detailed, appetizing, cinematic lighting, top down view`);
        const url = `https://image.pollinations.ai/prompt/${prompt}?width=800&height=800&nologo=true`;

        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const reader = new FileReader();
            reader.onloadend = () => {
                this.setPreviewImage(reader.result);
            };
            reader.readAsDataURL(blob);
        } catch (e) {
            alert("Errore nella generazione dell'immagine.");
            this.imagePreviewText.innerHTML = "<span class='material-icons-round'>add_a_photo</span> Aggiungi Foto";
        }
    },

    // --- Importazione IA da Testo ---
    analyzeText: async function() {
        const textContent = this.importTextArea.value.trim();
        if (!textContent || textContent.length < 50) {
            alert("Incolla l'intero testo della ricetta prima di analizzarlo.");
            return;
        }

        const originalBtnHtml = this.btnAnalyzeText.innerHTML;
        this.btnAnalyzeText.innerHTML = `<span class="material-icons-round" style="margin-right: 8px; vertical-align: middle;">hourglass_empty</span> Analisi in corso...`;
        
        try {
            const aiPrompt = `Sei un assistente culinario. Estrai i dati della ricetta da questo testo. 
Rispondi SOLO con un JSON valido con questo formato: 
{"title": "nome", "category": "categoria", "servings": 4, "ingredients": [{"name": "Nome ingrediente", "qty": 100, "unit": "g"}], "instructions": ["Passo 1...", "Passo 2..."]}. 
REGOLE: 
1) In 'ingredients', 'qty' deve essere un NUMERO (se è "mezzo" scrivi 0.5, se non c'è numero scrivi 1), 'unit' deve essere l'unità (es. "g", "pz"), 'name' deve avere prima lettera Maiuscola. 
2) In 'instructions', estrai l'elenco dei passaggi dal testo fornito. Non inventare nulla che non sia nel testo. Se non ci sono, lascia l'array vuoto.
Testo: ${textContent.substring(0, 3000)}`;
            
            const aiUrl = `https://text.pollinations.ai/`;
            const aiRes = await fetch(aiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [{ role: 'user', content: aiPrompt }],
                    jsonMode: true
                })
            });
            const recipeJsonStr = await aiRes.text();
            
            const jsonMatch = recipeJsonStr.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                console.error("Testo grezzo AI:", recipeJsonStr);
                throw new Error("Formato JSON non trovato. Riprova.");
            }
            
            let recipeData;
            try {
                recipeData = JSON.parse(jsonMatch[0]);
            } catch (err) {
                console.error("Errore Parse:", err, "JSON Tentato:", jsonMatch[0]);
                throw new Error("JSON Corrotto generato dall'IA.");
            }

            if (!recipeData.title && (!recipeData.ingredients || recipeData.ingredients.length === 0)) {
                throw new Error("L'IA non ha trovato nessuna ricetta valida.");
            }

            this.currentEditingId = null;
            this.resetForm();
            this.navigate('add'); 

            document.getElementById('recipe-title').value = recipeData.title || '';
            document.getElementById('recipe-category').value = recipeData.category || 'Generica';
            document.getElementById('recipe-servings').value = recipeData.servings || 4;

            this.ingredientsContainer.innerHTML = '';
            if (recipeData.ingredients && Array.isArray(recipeData.ingredients)) {
                recipeData.ingredients.forEach(ing => {
                    const capName = ing.name ? ing.name.charAt(0).toUpperCase() + ing.name.slice(1) : '';
                    this.addIngredientRow(capName, ing.qty, ing.unit);
                });
            } else {
                this.addIngredientRow();
            }

            if (recipeData.instructions && Array.isArray(recipeData.instructions)) {
                this.recipeInstructionsInput.value = recipeData.instructions.join('\n\n');
            }

            // Auto-generiamo l'immagine per forza poiché non abbiamo un URL di immagine
            await this.generateAutoImage();

        } catch (e) {
            console.error(e);
            alert("Errore AI: " + e.message);
        } finally {
            this.btnAnalyzeText.innerHTML = originalBtnHtml;
        }
    },

    saveRecipe: function() {
        const title = document.getElementById('recipe-title').value.trim();
        const category = document.getElementById('recipe-category').value.trim();
        const servings = parseInt(document.getElementById('recipe-servings').value);

        if (!title || !category || !servings || isNaN(servings)) {
            alert("Compila tutti i campi base (Titolo, Categoria, Persone).");
            return;
        }

        const ingredients = [];
        const rows = this.ingredientsContainer.querySelectorAll('.ingredient-row');
        
        let valid = true;
        rows.forEach(row => {
            const name = row.querySelector('.ing-name').value.trim();
            const qty = parseFloat(row.querySelector('.ing-qty').value);
            const unit = row.querySelector('.ing-unit').value.trim();

            if (name && !isNaN(qty) && unit) {
                ingredients.push({ name, qty, unit });
            } else if (name || !isNaN(qty) || unit) {
                valid = false;
            }
        });

        if (!valid || ingredients.length === 0) {
            alert("Compila correttamente almeno un ingrediente.");
            return;
        }

        const recipeData = {
            title,
            category,
            originalServings: servings,
            ingredients,
            instructions: this.recipeInstructionsInput.value.trim(),
            image: this.currentImageBase64
        };

        if (this.currentEditingId) {
            recipeData.id = this.currentEditingId;
            DB.updateRecipe(recipeData);
        } else {
            DB.saveRecipe(recipeData);
        }
        
        this.navigate('home');
    },

    // ==========================================
    // RECIPE DETAIL VIEW (CALCULATOR)
    // ==========================================
    openRecipe: function(id) {
        const recipe = DB.getRecipeById(id);
        if (!recipe) return;

        this.currentRecipeId = id;
        
        if (recipe.image) {
            this.detailHeroImg.src = recipe.image;
            this.detailHeroImg.style.display = 'block';
        } else {
            this.detailHeroImg.style.display = 'none';
        }

        this.detailTitle.textContent = recipe.title;
        this.detailCategory.textContent = recipe.category;
        
        this.currentServings.textContent = recipe.originalServings;
        
        this.renderIngredientsList(recipe.ingredients, recipe.originalServings, recipe.originalServings);
        
        if (recipe.instructions && recipe.instructions.length > 0) {
            this.detailInstructionsContainer.style.display = 'block';
            this.detailInstructionsList.innerHTML = '';
            
            const steps = recipe.instructions.split('\n\n');
            steps.forEach(step => {
                if (step.trim()) {
                    const li = document.createElement('li');
                    li.textContent = step.trim();
                    this.detailInstructionsList.appendChild(li);
                }
            });
        } else {
            this.detailInstructionsContainer.style.display = 'none';
        }
        
        this.navigate('recipe');
    },

    handleStepperInput: function(delta) {
        let current = parseInt(this.currentServings.textContent);
        let targetServings = current + delta;
        if (targetServings < 1) targetServings = 1;
        if (targetServings > 99) targetServings = 99;
        
        this.currentServings.textContent = targetServings;
        
        // Animazione Pop
        this.currentServings.classList.remove('pop');
        // Forza reflow per riavviare l'animazione
        void this.currentServings.offsetWidth;
        this.currentServings.classList.add('pop');
        
        setTimeout(() => this.currentServings.classList.remove('pop'), 150);

        const recipe = DB.getRecipeById(this.currentRecipeId);
        if (recipe) {
            this.renderIngredientsList(recipe.ingredients, recipe.originalServings, targetServings);
        }
    },

    renderIngredientsList: function(ingredients, originalServings, targetServings) {
        this.detailIngredients.innerHTML = '';
        
        ingredients.forEach(ing => {
            let newQty = (ing.qty / originalServings) * targetServings;
            newQty = Math.round(newQty * 10) / 10;
            
            const li = document.createElement('li');
            li.className = 'detail-ingredient-item';
            
            const formattedQty = Number.isInteger(newQty) ? newQty : newQty.toFixed(1);

            li.innerHTML = `
                <span class="detail-ingredient-name">${ing.name}</span>
                <span class="detail-ingredient-amount">${formattedQty} ${ing.unit}</span>
            `;
            this.detailIngredients.appendChild(li);
        });
    },

    editCurrentRecipe: function() {
        const recipe = DB.getRecipeById(this.currentRecipeId);
        if (!recipe) return;

        this.currentEditingId = recipe.id;
        
        this.navigate('add');
        
        document.getElementById('recipe-title').value = recipe.title;
        document.getElementById('recipe-category').value = recipe.category;
        document.getElementById('recipe-servings').value = recipe.originalServings;
        this.recipeInstructionsInput.value = recipe.instructions || '';
        
        if (recipe.image) {
            this.setPreviewImage(recipe.image);
        }

        this.ingredientsContainer.innerHTML = '';
        recipe.ingredients.forEach(ing => {
            this.addIngredientRow(ing.name, ing.qty, ing.unit);
        });
    },

    deleteCurrentRecipe: function() {
        if (confirm("Sei sicuro di voler eliminare questa ricetta?")) {
            DB.deleteRecipe(this.currentRecipeId);
            this.navigate('home');
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
