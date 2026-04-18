// db.js - Gestione persistenza tramite localStorage (simula un DB)

const DB_KEY = 'ricette_app_data';

const DB = {
    // Inizializza il DB o recupera i dati esistenti
    getRecipes: function() {
        const data = localStorage.getItem(DB_KEY);
        if (data) {
            return JSON.parse(data);
        }
        return []; // Array vuoto se non ci sono dati
    },

    // Salva una nuova ricetta
    saveRecipe: function(recipe) {
        const recipes = this.getRecipes();
        // Aggiungi un ID univoco
        recipe.id = Date.now().toString();
        recipes.push(recipe);
        localStorage.setItem(DB_KEY, JSON.stringify(recipes));
        return recipe;
    },

    // Ottieni singola ricetta per ID
    getRecipeById: function(id) {
        const recipes = this.getRecipes();
        return recipes.find(r => r.id === id);
    },

    // Aggiorna ricetta esistente
    updateRecipe: function(updatedRecipe) {
        let recipes = this.getRecipes();
        const index = recipes.findIndex(r => r.id === updatedRecipe.id);
        if (index !== -1) {
            recipes[index] = updatedRecipe;
            localStorage.setItem(DB_KEY, JSON.stringify(recipes));
        }
        return updatedRecipe;
    },

    // Elimina ricetta
    deleteRecipe: function(id) {
        let recipes = this.getRecipes();
        recipes = recipes.filter(r => r.id !== id);
        localStorage.setItem(DB_KEY, JSON.stringify(recipes));
    }
};
