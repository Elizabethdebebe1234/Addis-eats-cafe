
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const nutritionData = {
  "doro wot": {
    calories: 650,
    protein: 38,
    carbohydrates: 48,
    fat: 32,
    fiber: 5,
  },
  "tibs": {
    calories: 580,
    protein: 35,
    carbohydrates: 35,
    fat: 34,
    fiber: 4,
  },
  "shiro": {
    calories: 420,
    protein: 18,
    carbohydrates: 55,
    fat: 14,
    fiber: 12,
  },
  "kitfo": {
    calories: 620,
    protein: 40,
    carbohydrates: 8,
    fat: 46,
    fiber: 2,
  },
  "misir wot": {
    calories: 380,
    protein: 19,
    carbohydrates: 55,
    fat: 9,
    fiber: 15,
  },
  "injera": {
    calories: 180,
    protein: 5,
    carbohydrates: 38,
    fat: 1,
    fiber: 4,
  },
};

// General estimate used for dishes not listed above.
const defaultNutrition = {
  calories: 500,
  protein: 20,
  carbohydrates: 55,
  fat: 20,
  fiber: 7,
};

function DishModal({ dish, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!dish) return;

    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dish, onClose]);

  if (!dish) return null;

  function handleBackdropClick(event) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  const nutrition =
    dish.nutrition ||
    nutritionData[dish.name.toLowerCase().trim()] ||
    defaultNutrition;

  const nutritionItems = [
    { label: "Calories", value: `${nutrition.calories} kcal` },
    { label: "Protein", value: `${nutrition.protein} g` },
    { label: "Carbohydrates", value: `${nutrition.carbohydrates} g` },
    { label: "Fat", value: `${nutrition.fat} g` },
    { label: "Fiber", value: `${nutrition.fiber} g` },
  ];

  return createPortal(
    <div
      className="dish-modal-backdrop"
      onMouseDown={handleBackdropClick}
    >
      <div
        className="dish-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dish-modal-title"
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="dish-modal-close"
          onClick={onClose}
          aria-label="Close dish details"
        >
          ×
        </button>

        {dish.image && (
          <img
            src={dish.image}
            alt={dish.name}
            className="dish-modal-image"
          />
        )}

        <div className="dish-modal-content">
          <h2 id="dish-modal-title">{dish.name}</h2>

          <p className="dish-modal-price">
            {dish.price} ETB
          </p>

          {dish.spicy && (
            <p className="dish-modal-spicy">🌶️ Spicy</p>
          )}

          <p>
            Enjoy this delicious Addis Eats dish prepared with
            authentic Ethiopian flavors.
          </p>

          <h3>Nutrition Information</h3>

          <p>
            <small>Estimated values per serving</small>
          </p>

          <div className="dish-nutrition">
            {nutritionItems.map((item) => (
              <div className="nutrition-item" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>

          <p>
            <small>
              Nutritional values are estimates. Actual values may
              vary depending on ingredients and serving size.
            </small>
          </p>

          <button
            type="button"
            className="checkout-button"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default DishModal;
