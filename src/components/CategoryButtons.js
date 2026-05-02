import React from "react";
import { Button, ButtonGroup } from "@mui/material";

const categories = ["All", "Vegetarian", "Vegan", "Gluten-Free", "Dairy-Free"];

const CategoryButtons = ({ selectedCategory, onSelectCategory }) => {
  return (
    <div style={{ textAlign: "center", marginBottom: "20px" }}>
      <ButtonGroup variant="outlined" aria-label="Category Button Group">
        {categories.map((category) => (
          <Button
            key={category}
            onClick={() => onSelectCategory(category)}
            style={{
              fontWeight: "bold",
              textTransform: "none",
              borderColor: selectedCategory === category ? "black" : "#ddd",
              color: selectedCategory === category ? "white" : "black",
              backgroundColor: selectedCategory === category ? "black" : "white",
            }}
          >
            {category}
          </Button>
        ))}
      </ButtonGroup>
    </div>
  );
};

export default CategoryButtons;
