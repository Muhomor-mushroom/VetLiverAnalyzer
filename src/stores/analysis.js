import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { LiverBiochemistryAnalyzer } from "../utils/liverAnalyzer";
import {
  REFERENCE_RANGES,
  ReferenceUtils,
} from "../assets/data/referenceRanges";
import IIPNCalculator from "../utils/iipnCalculator";

export const useAnalysisStore = defineStore("analysis", () => {
  // Состояние
  const selectedAnimal = ref("dog");
  const inputValues = ref({});
  const analysisHistory = ref([]);
  const currentResult = ref(null);
  const isLoading = ref(false);
  const petName = ref("");
  const petAgeYears = ref(0);
  const petAgeMonths = ref(0);
  const petGender = ref(""); // "male" | "female" | ""
  const petAge = computed(() => {
    if (petAgeYears.value === 0 && petAgeMonths.value === 0) return '';
    const decl = (n, forms) => n % 10 === 1 && n % 100 !== 11 ? forms[0] : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? forms[1] : forms[2];
    if (petAgeYears.value > 0 && petAgeMonths.value > 0)
      return `${petAgeYears.value} ${decl(petAgeYears.value, ['год', 'года', 'лет'])}, ${petAgeMonths.value} ${decl(petAgeMonths.value, ['месяц', 'месяца', 'месяцев'])}`;
    if (petAgeYears.value > 0)
      return `${petAgeYears.value} ${decl(petAgeYears.value, ['год', 'года', 'лет'])}`;
    return `${petAgeMonths.value} ${decl(petAgeMonths.value, ['месяц', 'месяца', 'месяцев'])}`;
  });

  const analysisDate = ref(new Date().toISOString().split("T")[0]);

  // IIPN результат
  const iipnResult = ref(null);
  const currentIIPN = ref(null); // для удобства

  // ОАК состояния
  const cbcHistory = ref([]);          // отдельная история ОАК
  const currentCbcRecord = ref(null);  // для отображения в модалке
  const currentCbcValues = ref({});    // текущие значения ОАК для привязки к биохимии
  const currentCbcResult = ref(null);  // текущий результат ОАК

  const HISTORY_STORAGE_KEY = "vetLiverAnalysisHistory_v2";
  const CBC_HISTORY_KEY = "vetLiverCbcHistory";
  const MAX_HISTORY_ITEMS = 200;

  // Загрузка истории биохимии из localStorage
  const loadHistory = () => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.version === "2.0" && Array.isArray(parsed.data)) {
          analysisHistory.value = parsed.data;
        } else if (Array.isArray(parsed)) {
          analysisHistory.value = parsed;
        } else {
          analysisHistory.value = [];
        }
        const oneYearAgo = Date.now() - 365 * 24 * 60 * 60 * 1000;
        analysisHistory.value = analysisHistory.value.filter(
          (item) =>
            item &&
            item.timestamp &&
            new Date(item.timestamp).getTime() > oneYearAgo,
        );
      } else {
        migrateFromOldStorage();
      }
    } catch (error) {
      console.error("Ошибка загрузки истории:", error);
      analysisHistory.value = [];
    }
  };

  // Загрузка истории ОАК
  const loadCbcHistory = () => {
    try {
      const saved = localStorage.getItem(CBC_HISTORY_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          cbcHistory.value = parsed;
        } else {
          cbcHistory.value = [];
        }
      } else {
        cbcHistory.value = [];
      }
    } catch (e) { 
      console.error("Ошибка загрузки истории ОАК:", e);
      cbcHistory.value = [];
    }
  };

  // Сохранение истории ОАК
  const saveCbcHistory = () => {
    try {
      const toSave = cbcHistory.value.slice(-MAX_HISTORY_ITEMS);
      localStorage.setItem(CBC_HISTORY_KEY, JSON.stringify(toSave));
    } catch (error) {
      console.error("Ошибка сохранения истории ОАК:", error);
    }
  };

  // Сохранение записи ОАК
  const saveCbcRecord = (record) => {
    const newRecord = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      ...record
    };
    cbcHistory.value.unshift(newRecord);
    saveCbcHistory();
    currentCbcRecord.value = newRecord;
    return newRecord;
  };

  // Получение записи ОАК по ID
  const getCbcRecordById = (id) => cbcHistory.value.find(r => r.id === id);

  // Установка текущих значений ОАК
  const setCbcValues = (values) => {
    currentCbcValues.value = values ? { ...values } : {};
  };

  // Установка текущего результата ОАК
  const setCbcResult = (result) => {
    currentCbcResult.value = result ? { ...result } : null;
  };

  // Очистка текущих значений ОАК
  const clearCurrentCbc = () => {
    currentCbcValues.value = {};
    currentCbcResult.value = null;
  };

  // Получение всех записей ОАК
  const getAllCbcRecords = () => {
    return [...cbcHistory.value];
  };

  // Удаление записи ОАК
  const deleteCbcRecord = (id) => {
    const index = cbcHistory.value.findIndex((item) => item.id === id);
    if (index !== -1) {
      cbcHistory.value.splice(index, 1);
      saveCbcHistory();
      return true;
    }
    return false;
  };

  const migrateFromOldStorage = () => {
    try {
      const oldData = localStorage.getItem("vetLiverAnalysisHistory");
      if (oldData) {
        const parsed = JSON.parse(oldData);
        if (Array.isArray(parsed)) {
          analysisHistory.value = parsed;
          saveHistory();
          localStorage.removeItem("vetLiverAnalysisHistory");
        }
      }
    } catch (error) {
      console.error("Ошибка миграции истории:", error);
    }
  };

  const saveHistory = () => {
    try {
      const toSave = analysisHistory.value.slice(-MAX_HISTORY_ITEMS);
      const storageData = {
        version: "2.0",
        timestamp: new Date().toISOString(),
        count: toSave.length,
        data: toSave,
      };
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(storageData));
    } catch (error) {
      console.error("Ошибка сохранения истории:", error);
      try {
        localStorage.setItem(
          HISTORY_STORAGE_KEY,
          JSON.stringify(analysisHistory.value.slice(-MAX_HISTORY_ITEMS)),
        );
      } catch (fallbackError) {
        console.error("Критическая ошибка сохранения:", fallbackError);
      }
    }
  };

  const exportHistory = (format = "json") => {
    try {
      const data = {
        meta: {
          exportedAt: new Date().toISOString(),
          app: "VetLiver Analyzer",
          version: "2.0",
          recordCount: analysisHistory.value.length,
          cbcRecordCount: cbcHistory.value.length,
        },
        history: analysisHistory.value,
        cbcHistory: cbcHistory.value,
      };
      if (format === "json") {
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: "application/json" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(dataBlob);
        link.download = `vetliver_history_${new Date().toISOString().split("T")[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return { success: true, count: data.history.length };
      }
      return { success: false, error: "CSV экспорт пока не реализован" };
    } catch (error) {
      console.error("Ошибка экспорта:", error);
      return { success: false, error: error.message };
    }
  };

  const importHistory = (file) => {
    return new Promise((resolve, reject) => {
      try {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const content = event.target.result;
            let importedData = JSON.parse(content);
            if (!importedData.history || !Array.isArray(importedData.history)) {
              if (Array.isArray(importedData)) {
                importedData = { history: importedData };
              } else {
                throw new Error("Некорректный формат файла");
              }
            }
            const validRecords = importedData.history.filter(
              (record) =>
                record && record.id && record.timestamp && record.animalType,
            );
            if (validRecords.length === 0) {
              throw new Error("Не найдено валидных записей");
            }
            analysisHistory.value = [
              ...validRecords,
              ...analysisHistory.value,
            ].slice(-MAX_HISTORY_ITEMS);
            
            // Импорт истории ОАК, если есть
            if (importedData.cbcHistory && Array.isArray(importedData.cbcHistory)) {
              const validCbcRecords = importedData.cbcHistory.filter(
                (record) => record && record.id && record.timestamp && record.animalType,
              );
              if (validCbcRecords.length > 0) {
                cbcHistory.value = [
                  ...validCbcRecords,
                  ...cbcHistory.value,
                ].slice(-MAX_HISTORY_ITEMS);
                saveCbcHistory();
              }
            }
            
            saveHistory();
            resolve({
              success: true,
              imported: validRecords.length,
              skipped: importedData.history.length - validRecords.length,
              total: analysisHistory.value.length,
            });
          } catch (parseError) {
            reject({
              success: false,
              error: "Ошибка разбора файла: " + parseError.message,
            });
          }
        };
        reader.onerror = () => {
          reject({ success: false, error: "Ошибка чтения файла" });
        };
        reader.readAsText(file);
      } catch (error) {
        reject({ success: false, error: error.message });
      }
    });
  };

  const clearHistory = () => {
    if (
      confirm(`Удалить всю историю (${analysisHistory.value.length} записей биохимии и ${cbcHistory.value.length} записей ОАК)?`)
    ) {
      analysisHistory.value = [];
      cbcHistory.value = [];
      localStorage.removeItem(HISTORY_STORAGE_KEY);
      localStorage.removeItem(CBC_HISTORY_KEY);
      return { success: true, cleared: true };
    }
    return { success: false, cleared: false };
  };

  // Геттеры
  const animalName = computed(() => {
    const names = {
      dog: "Собака",
      cat: "Кошка",
      guineaPig: "Морская свинка",
      rabbit: "Кролик",
      rat: "Крыса",
      chinchilla: "Шиншилла",
      hamster: "Хомяк",
      cattle: "КРС",
      sheepGoat: "МРС",
      horse: "Лошадь",
      pig: "Свинья",
    };
    return names[selectedAnimal.value] || selectedAnimal.value;
  });

  const availableParameters = computed(() => {
    return ReferenceUtils.getAllParameters(selectedAnimal.value);
  });

  const historyCount = computed(() => analysisHistory.value.length);
  const cbcHistoryCount = computed(() => cbcHistory.value.length);

  // Основные действия
  const setAnimalType = (animalType) => {
    selectedAnimal.value = animalType;
    inputValues.value = {};
  };

  const setPetName = (name) => {
    petName.value = name || "";
  };
  const setPetAge = (years, months) => {
    petAgeYears.value = years !== undefined && years !== null ? years : 0;
    petAgeMonths.value = months !== undefined && months !== null ? months : 0;
  };
  const setPetGender = (gender) => {
    petGender.value = gender || "";
  };
  const clearPetInfo = () => {
    petName.value = "";
    petAgeYears.value = 0;
    petAgeMonths.value = 0;
    petGender.value = "";
  };
  const clearCurrentAnalysis = () => {
    inputValues.value = {};
    currentResult.value = null;
    iipnResult.value = null;
    currentIIPN.value = null;
  };
  const resetAll = () => {
    selectedAnimal.value = "dog";
    inputValues.value = {};
    currentResult.value = null;
    petName.value = "";
    petAgeYears.value = 0;
    petAgeMonths.value = 0;
    petGender.value = "";
    iipnResult.value = null;
    clearCurrentCbc();
  };

  const updateInputValue = (parameter, value) => {
    if (value === "" || value === null || isNaN(value)) {
      delete inputValues.value[parameter];
    } else {
      inputValues.value[parameter] = parseFloat(value);
    }
  };

  const reuseAnalysis = (record) => {
    if (!record) return;
    selectedAnimal.value = record.animalType;
    inputValues.value = { ...record.inputValues };
    petName.value = record.petName || "";
    // Парсим возраст из старой строки или берём из нового формата
    if (typeof record.petAge === 'string' && record.petAge) {
      const yearsMatch = record.petAge.match(/(\d+)\s*год/);
      const monthsMatch = record.petAge.match(/(\d+)\s*месяц/);
      petAgeYears.value = yearsMatch ? parseInt(yearsMatch[1]) : 0;
      petAgeMonths.value = monthsMatch ? parseInt(monthsMatch[1]) : 0;
    } else if (typeof record.petAge === 'object') {
      petAgeYears.value = record.petAge.years || 0;
      petAgeMonths.value = record.petAge.months || 0;
    }
    // Восстанавливаем пол
    petGender.value = record.petGender || "";
    if (record.result) currentResult.value = record.result;
    if (record.iipn) {
      iipnResult.value = record.iipn;
      currentIIPN.value = record.iipn;
    } else {
      restoreIIPNFromCurrentResult();
    }
    // Загружаем ОАК, если есть
    if (record.cbcValues) {
      setCbcValues(record.cbcValues);
      setCbcResult(record.cbcResult);
    } else {
      clearCurrentCbc();
    }
  };

  // Полная загрузка записи (для истории)
  const loadFullRecord = (record) => {
    setAnimalType(record.animalType);
    inputValues.value = { ...record.inputValues };
    petName.value = record.petName || '';
    if (typeof record.petAge === 'string' && record.petAge) {
      const yearsMatch = record.petAge.match(/(\d+)\s*год/);
      const monthsMatch = record.petAge.match(/(\d+)\s*месяц/);
      petAgeYears.value = yearsMatch ? parseInt(yearsMatch[1]) : 0;
      petAgeMonths.value = monthsMatch ? parseInt(monthsMatch[1]) : 0;
    } else if (typeof record.petAge === 'object') {
      petAgeYears.value = record.petAge.years || 0;
      petAgeMonths.value = record.petAge.months || 0;
    }
    // Восстанавливаем пол
    petGender.value = record.petGender || '';
    currentResult.value = record.result;
    if (record.iipn) {
      iipnResult.value = record.iipn;
      currentIIPN.value = record.iipn;
    }
    if (record.cbcValues) {
      setCbcValues(record.cbcValues);
      setCbcResult(record.cbcResult);
    } else {
      clearCurrentCbc();
    }
  };

  const runAnalysis = () => {
    console.log('🔵 runAnalysis начат');
    isLoading.value = true;
    setTimeout(() => {
      try {
        console.log('🟡 анализ выполняется...');
        const analyzer = new LiverBiochemistryAnalyzer(selectedAnimal.value);
        const result = analyzer.analyze(inputValues.value);

        // ФИЛЬТРАЦИЯ ИСТОРИИ ДЛЯ ДИНАМИКИ (только то же животное)
        const historyForThisAnimal = analysisHistory.value.filter(record =>
          record.animalType === selectedAnimal.value &&
          record.petName === petName.value
        );

        const iipnCalc = new IIPNCalculator(selectedAnimal.value);
        const iipnData = iipnCalc.calculateIIPN(
          inputValues.value,
          historyForThisAnimal   // ← передаём отфильтрованный массив
        );
        iipnResult.value = iipnData;
        currentIIPN.value = iipnData;

        const analysisRecord = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          animalType: selectedAnimal.value,
          animalName: animalName.value,
          petName: petName.value,
          petGender: petGender.value,
          analysisDate: analysisDate.value,
          petAge: { years: petAgeYears.value, months: petAgeMonths.value },
          inputValues: { ...inputValues.value },
          result,
          iipn: iipnData,
          notes: "",
          cbcValues: Object.keys(currentCbcValues.value).length > 0 ? { ...currentCbcValues.value } : null,
          cbcResult: currentCbcResult.value ? { ...currentCbcResult.value } : null
        };
        currentResult.value = result;
        analysisHistory.value.unshift(analysisRecord);
        saveHistory();
        console.log('🟢 анализ успешно завершён');
      } catch (error) {
        console.error("Ошибка анализа:", error);
        currentResult.value = {
          error: "Ошибка при анализе данных",
          details: error.message,
          diagnoses: [],
          confidence: 0,
          deviations: { elevated: [], decreased: [], normal: [], critical: [] },
          recommendations: [
            "Проверьте правильность введённых данных",
            "Убедитесь, что выбран правильный вид животного",
          ],
        };
        iipnResult.value = {
          index: 0,
          severity: "ошибка",
          contributions: [],
          trendCoefficient: 1,
          formula: "",
        };
      } finally {
        console.log('⚪ finally, isLoading = false');
        isLoading.value = false;
      }
    }, 500);
  };

  const restoreIIPNFromCurrentResult = () => {
    if (currentResult.value && !iipnResult.value) {
      // Также фильтруем при восстановлении
      const historyForThisAnimal = analysisHistory.value.filter(record =>
        record.animalType === selectedAnimal.value &&
        record.petName === petName.value
      );
      const lastRecord = historyForThisAnimal.find(
        (r) =>
          r.result === currentResult.value &&
          JSON.stringify(r.inputValues) === JSON.stringify(inputValues.value),
      );
      if (lastRecord && lastRecord.iipn) {
        iipnResult.value = lastRecord.iipn;
        currentIIPN.value = lastRecord.iipn;
      } else {
        const iipnCalc = new IIPNCalculator(selectedAnimal.value);
        const iipnData = iipnCalc.calculateIIPN(
          inputValues.value,
          historyForThisAnimal,
        );
        iipnResult.value = iipnData;
        currentIIPN.value = iipnData;
      }
    }
  };

  const deleteHistoryItem = (id) => {
    const index = analysisHistory.value.findIndex((item) => item.id === id);
    if (index !== -1) {
      analysisHistory.value.splice(index, 1);
      saveHistory();
    }
  };

  const getRecordsForComparison = (recordId1, recordId2) => {
    const record1 = analysisHistory.value.find((r) => r.id === recordId1);
    const record2 = analysisHistory.value.find((r) => r.id === recordId2);
    if (!record1 || !record2) return null;
    return { record1, record2 };
  };

  // Инициализация
  loadHistory();
  loadCbcHistory();

  return {
    // Существующие
    selectedAnimal,
    inputValues,
    analysisHistory,
    currentResult,
    isLoading,
    petName,
    petAge,
    petGender,
    iipnResult,
    currentIIPN,
    animalName,
    availableParameters,
    historyCount,
    setAnimalType,
    updateInputValue,
    runAnalysis,
    deleteHistoryItem,
    setPetName,
    setPetAge,
    setPetGender,
    clearPetInfo,
    clearCurrentAnalysis,
    resetAll,
    reuseAnalysis,
    clearHistory,
    exportHistory,
    importHistory,
    loadHistory,
    saveHistory,
    restoreIIPNFromCurrentResult,
    analysisDate,
    setAnalysisDate: (date) => {
      analysisDate.value = date;
    },
    getRecordsForComparison,
    
    // ОАК
    cbcHistory,
    cbcHistoryCount,
    currentCbcRecord,
    currentCbcValues,
    currentCbcResult,
    loadCbcHistory,
    saveCbcRecord,
    getCbcRecordById,
    deleteCbcRecord,
    getAllCbcRecords,
    loadFullRecord,
    setCbcValues,
    setCbcResult,
    clearCurrentCbc,
  };
});