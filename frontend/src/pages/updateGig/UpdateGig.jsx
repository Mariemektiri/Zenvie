import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import newRequest from "../../utils/newRequest";
import upload from "../../utils/upload";
import "./UpdateGig.scss";

const UpdateGig = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [gigData, setGigData] = useState({
    title: "",
    cat: "",
    cover: "",
    images: [],
    desc: "",
    shortTitle: "",
    shortDesc: "",
    deliveryTime: "",
    revisionNumber: "",
    features: [],
    price: "",
  });
  const [singleFile, setSingleFile] = useState(undefined);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchGigData = async () => {
      try {
        const res = await newRequest.get(`/gigs/single/${id}`);
        setGigData(res.data);
      } catch (err) {
        console.error("Error fetching gig data:", err);
      }
    };
    fetchGigData();
  }, [id]);

  const mutation = useMutation({
    mutationFn: (updatedGig) => {
      return newRequest.put(`/gigs/${id}`, updatedGig);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["myGigs"]);
      navigate("/mygigs");
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setGigData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFeature = (e) => {
    e.preventDefault();
    const feature = e.target[0].value;
    if (feature) {
      setGigData((prev) => ({
        ...prev,
        features: [...prev.features, feature],
      }));
      e.target[0].value = "";
    }
  };

  const handleDeleteFeature = (feature) => {
    setGigData((prev) => ({
      ...prev,
      features: prev.features.filter((f) => f !== feature),
    }));
  };

  const handleUpload = async () => {
    setUploading(true);
    try {
      const cover = singleFile ? await upload(singleFile) : gigData.cover;
      const images = files.length
        ? await Promise.all([...files].map((file) => upload(file)))
        : gigData.images;
      setUploading(false);
      setGigData((prev) => ({
        ...prev,
        cover,
        images,
      }));
    } catch (err) {
      console.log("Error uploading files:", err);
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(gigData);
  };

  return (
    <div className="updateGig">
      <div className="container">
        <h1>Update Gig</h1>
        <form onSubmit={handleSubmit}>
          <div className="info">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              name="title"
              value={gigData.title}
              onChange={handleChange}
            />

<label htmlFor="">Category</label>
            <select name="cat" id="cat" onChange={handleChange}>
              <option value="SEO">SEO</option>
              <option value="SocialMedia">SocialMedia</option>
              <option value="Blog">Blog</option>
              <option value="GoogleAds">GoogleAds</option>
              <option value="PromotionalVideo">PromotionalVideo</option>
              <option value="InfluencerCampaigns">InfluencerCampaigns</option>
              <option value="MobileAdvertising">MobileAdvertising</option>
              <option value="BannerAdDesign">BannerAdDesign</option>
              <option value="MarketAnalysis">MarketAnalysis</option>
             
            </select>

            <label htmlFor="cover">Cover Image</label>
            <input
              type="file"
              onChange={(e) => setSingleFile(e.target.files[0])}
            />

            <label htmlFor="images">Upload Images</label>
            <input
              type="file"
              multiple
              onChange={(e) => setFiles(e.target.files)}
            />
            <button type="button" onClick={handleUpload}>
              {uploading ? "Uploading..." : "Upload"}
            </button>

            <label htmlFor="desc">Description</label>
            <textarea
              name="desc"
              value={gigData.desc}
              onChange={handleChange}
            ></textarea>
          </div>

          <div className="details">
            <label htmlFor="shortTitle">Service Title</label>
            <input
              type="text"
              name="shortTitle"
              value={gigData.shortTitle}
              onChange={handleChange}
            />

            <label htmlFor="shortDesc">Short Description</label>
            <textarea
              name="shortDesc"
              value={gigData.shortDesc}
              onChange={handleChange}
            ></textarea>

            <label htmlFor="deliveryTime">Delivery Time (e.g. 3 days)</label>
            <input
              type="number"
              name="deliveryTime"
              value={gigData.deliveryTime}
              onChange={handleChange}
            />

            <label htmlFor="revisionNumber">Revision Number</label>
            <input
              type="number"
              name="revisionNumber"
              value={gigData.revisionNumber}
              onChange={handleChange}
            />

            <label htmlFor="features">Add Features</label>
            <form onSubmit={handleFeature} className="add">
              <input type="text" placeholder="e.g. page design" />
              <button type="submit">Add</button>
            </form>

            <div className="addedFeatures">
              {gigData.features.map((feature, index) => (
                <div key={index} className="featureItem">
                  {feature}
                  <button
                    type="button"
                    onClick={() => handleDeleteFeature(feature)}
                  >
                    X
                  </button>
                </div>
              ))}
            </div>

            <label htmlFor="price">Price</label>
            <input
              type="number"
              name="price"
              value={gigData.price}
              onChange={handleChange}
            />

            <button type="submit">Update Gig</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateGig;
