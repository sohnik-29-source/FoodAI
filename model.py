from transformers import pipeline

print("Loading FoodAI model... Please wait.")

food_classifier = pipeline(
    "image-classification",
    model="nateraw/food"
)

print("FoodAI model loaded successfully!")


def predict_food(image_path):
    results = food_classifier(image_path)
    return results[:5]
