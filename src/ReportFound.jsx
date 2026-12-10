
import { useState } from "react";
import { supabase } from "./supabase";
import "./ReportFound.css";

function ReportFound() {
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [dateFound, setDateFound] = useState("");
  const [locationFound, setLocationFound] = useState("");
  const [collectionLocation, setCollectionLocation] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!itemName || !category || !description || !dateFound ||
        !locationFound || !collectionLocation) {
      setMessage("Please fill in all required fields.");
      return;
    }

    if (selectedImage) {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

      if (!allowedTypes.includes(selectedImage.type)) {
        setMessage("Please select a JPG, PNG, or WebP image.");
        return;
      }

      if (selectedImage.size > 5 * 1024 * 1024) {
        setMessage("Image size must be less than 5 MB.");
        return;
      }
    }

    setLoading(true);

    let uploadedFilePath = null;

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Please log in again before submitting.");
      }

      let imageUrl = null;

      // Upload the image if one was selected.
      if (selectedImage) {
        const extension = selectedImage.name.split(".").pop().toLowerCase();
        uploadedFilePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("item-images")
          .upload(uploadedFilePath, selectedImage, {
            cacheControl: "3600",
            upsert: false,
            contentType: selectedImage.type,
          });

        if (uploadError) {
          throw uploadError;
        }

        const { data } = supabase.storage
          .from("item-images")
          .getPublicUrl(uploadedFilePath);

        imageUrl = data.publicUrl;
      }

      // Save the report details in the database.
      const { error: insertError } = await supabase
        .from("found_reports")
        .insert([
          {
            user_id: user.id,
            item_name: itemName,
            category: category,
            description: description,
            date_found: dateFound,
            location_found: locationFound,
            collection_location: collectionLocation,
            image_url: imageUrl,
          },
        ]);

      if (insertError) {
        // Remove the uploaded image if saving the report fails.
        if (uploadedFilePath) {
          await supabase.storage
            .from("item-images")
            .remove([uploadedFilePath]);
        }

        throw insertError;
      }

      setMessage("Found item reported successfully!");

      setItemName("");
      setCategory("");
      setDescription("");
      setDateFound("");
      setLocationFound("");
      setCollectionLocation("");
      setSelectedImage(null);

      const imageInput = document.getElementById("itemImage");
      if (imageInput) imageInput.value = "";
    } catch (error) {
      console.error("Report submission error:", error);
      setMessage(error.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-page">
      <div className="report-card card rise">
        <h2>Report a Found Item</h2>
        <p>Provide the details of the item you found.</p>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Item Name</label>
            <input
              type="text"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder="Enter item name"
              required
            />
          </div>

          <div className="field">
            <label>Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="">Select category</option>
              <option value="Electronics">Electronics</option>
              <option value="Books">Books</option>
              <option value="Clothing">Clothing</option>
              <option value="Accessories">Accessories</option>
              <option value="Documents">Documents</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the item"
              required
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label>Date Found</label>
              <input
                type="date"
                value={dateFound}
                onChange={(e) => setDateFound(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label>Location Found</label>
              <input
                type="text"
                value={locationFound}
                onChange={(e) => setLocationFound(e.target.value)}
                placeholder="Where did you find it?"
                required
              />
            </div>
          </div>

          <div className="field">
            <label>Collection Location</label>
            <input
              type="text"
              value={collectionLocation}
              onChange={(e) => setCollectionLocation(e.target.value)}
              placeholder="Where can the owner collect it?"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="itemImage">Upload Item Image (Optional)</label>
            <input
              id="itemImage"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) =>
                setSelectedImage(e.target.files?.[0] || null)
              }
            />
            <small>JPG, PNG or WebP. Maximum size: 5 MB.</small>
            {selectedImage && (
              <p>Selected: {selectedImage.name}</p>
            )}
          </div>

          {message && (
            <div className="alert">
              {message}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary report-submit"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Found Report"}
          </button>
        </form>

        <button
          type="button"
          className="report-back"
          onClick={() => window.history.back()}
        >
          Back
        </button>
      </div>
    </div>
  );
}

export default ReportFound;
