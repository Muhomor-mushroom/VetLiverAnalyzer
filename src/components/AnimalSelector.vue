<template>
  <div class="animal-selector">
    <h2>Выберите вид животного</h2>
    
    <div class="animal-grid">
      <button
        v-for="animal in animals"
        :key="animal.id"
        class="animal-card"
        :class="{ selected: animal.id === selectedAnimal }"
        @click="selectAnimal(animal.id)"
      >
        <div class="animal-icon">{{ animal.icon }}</div>
        <div class="animal-info">
          <h3>{{ animal.name }}</h3>
          <p>{{ animal.description }}</p>
          <small>{{ animal.parameters }} показателей</small>
        </div>
      </button>
    </div>

    <div class="pet-info">
      <div class="form-group">
        <label for="pet-name">Кличка:</label>
        <input
          id="pet-name"
          type="text"
          v-model="store.petName"
          placeholder="Введите кличку (необязательно)"
          class="pet-input"
        />
      </div>
      <div class="form-group">
        <label for="pet-age">Возраст:</label>
        <input
          id="pet-age"
          type="text"
          v-model="store.petAge"
          placeholder="например: 2 года, 6 месяцев"
          class="pet-input"
        />
      </div>
    </div>
    
    <div v-if="selectedAnimal" class="selected-animal-info">
      <h3>Выбрано: {{ selectedAnimalName }}</h3>
      <p>Доступно {{ availableParameters.length }} биохимических показателей</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAnalysisStore } from '../stores/analysis'

const store = useAnalysisStore()

const animals = [
  { id: 'dog', name: 'Собака', icon: '🐕', description: 'Домашние и служебные собаки', parameters: 14 },
  { id: 'cat', name: 'Кошка', icon: '🐈', description: 'Домашние кошки', parameters: 13 },
  { id: 'guineaPig', name: 'Морская свинка', icon: '🐹', description: 'Грызуны', parameters: 10 },
  { id: 'rabbit', name: 'Кролик', icon: '🐇', description: 'Декоративные кролики', parameters: 9 },
  { id: 'rat', name: 'Крыса', icon: '🐀', description: 'Декоративные крысы', parameters: 10 },
  { id: 'chinchilla', name: 'Шиншилла', icon: '🐭', description: 'Шиншиллы', parameters: 8 },
  { id: 'hamster', name: 'Хомяк', icon: '🐹', description: 'Хомяки', parameters: 8 },
  { id: 'cattle', name: 'КРС', icon: '🐄', description: 'Крупный рогатый скот', parameters: 10 },
  { id: 'sheepGoat', name: 'МРС', icon: '🐑', description: 'Овцы и козы', parameters: 10 },
  { id: 'horse', name: 'Лошадь', icon: '🐴', description: 'Лошади, пони', parameters: 13 },
  { id: 'pig', name: 'Свинья', icon: '🐷', description: 'Свиньи (поросята, свиноматки)', parameters: 14 }
]

const selectedAnimal = computed(() => store.selectedAnimal)
const selectedAnimalName = computed(() => store.animalName)
const availableParameters = computed(() => store.availableParameters)

const selectAnimal = (animalId) => {
  store.setAnimalType(animalId)
}
</script>

<style scoped>
.animal-selector {
  margin-bottom: 2rem;
}

.animal-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
  margin: 1rem 0;
}

.animal-card {
  padding: 1rem;
  border: 2px solid #ddd;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  text-align: left;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.animal-card:hover {
  border-color: #3498db;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}

.animal-card.selected {
  border-color: #2ecc71;
  background-color: #f0fff4;
}

.animal-icon {
  font-size: 2rem;
}

.animal-info h3 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
}

.animal-info p {
  margin: 0 0 0.5rem 0;
  color: #7f8c8d;
  font-size: 0.9rem;
}

.animal-info small {
  color: #95a5a6;
  font-size: 0.8rem;
}

.selected-animal-info {
  padding: 1rem;
  background: #e8f4fc;
  border-radius: 8px;
  margin-top: 1rem;
  border-left: 4px solid #3498db;
}

@media (max-width: 347px) {
  .animal-selector h2 {
    font-size: 17px;
  }
  .animal-card {
    flex-direction: column;
    width: 68%
  }
}

.pet-info {
  margin-top: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}
.form-group {
  flex: 1;
  min-width: 200px;
}
.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #2c3e50;
}
.pet-input {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
}
</style>