import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Check,
  Edit3,
  GraduationCap,
  MapPin,
  Plus,
  Save,
  UserRound,
  X,
} from "lucide-react";
import "./MyProfilePage.css";
import { defaultProfile } from "../data/profileData.js";

function TagList({ items, onRemove, editable = false }) {
  return (
    <div className="profile-tags">
      {items.map((item) => (
        <span className="profile-tag" key={item}>
          {item}
          {editable && (
            <button
              type="button"
              aria-label={`Remove ${item}`}
              onClick={() => onRemove(item)}
            >
              <X size={12} />
            </button>
          )}
        </span>
      ))}
    </div>
  );
}

export default function MyProfilePage({
  profile: savedProfile = defaultProfile,
  onUpdateProfile = () => {},
}) {
  const profile = savedProfile;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  const [tagInputs, setTagInputs] = useState({
    strengths: "",
    learning: "",
    interests: "",
  });
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const update = (key, value) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const addTag = (key) => {
    const value = tagInputs[key].trim();
    if (
      !value ||
      draft[key].some((item) => item.toLowerCase() === value.toLowerCase())
    )
      return;
    update(key, [...draft[key], value]);
    setTagInputs((current) => ({ ...current, [key]: "" }));
  };
  const save = async (event) => {
    event?.preventDefault();
    try {
      await onUpdateProfile(draft);
      setEditing(false);
      setNotice("Your profile has been saved to PeerPrep.");
    } catch (error) {
      setNotice(
        error.message || "Could not save your profile. Please try again.",
      );
    }
    window.setTimeout(() => setNotice(""), 3500);
  };
  const cancel = () => {
    setDraft(profile);
    setEditing(false);
    setTagInputs({ strengths: "", learning: "", interests: "" });
  };
  const initials =
    profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "PP";

  return (
    <main className="profile-page">
      <div className="profile-heading">
        <div>
          <div className="profile-eyebrow">
            <span>YOUR PEERPREP IDENTITY</span>
            <span>PROFILE</span>
          </div>
          <h1>My profile.</h1>
          <p>
            Share what you're good at, what you're learning and how you like to
            collaborate.
          </p>
        </div>
        {!editing ? (
          <button
            className="button button-primary"
            onClick={() => {
              setDraft(profile);
              setEditing(true);
            }}
          >
            <Edit3 size={15} /> Edit profile
          </button>
        ) : (
          <div className="profile-heading-actions">
            <button className="button button-secondary" onClick={cancel}>
              Cancel
            </button>
            <button className="button button-primary" onClick={save}>
              <Save size={15} /> Save changes
            </button>
          </div>
        )}
      </div>

      {notice && (
        <div className="profile-notice">
          <Check size={15} />
          {notice}
        </div>
      )}

      <section className="profile-hero-card">
        <div className="profile-avatar">{initials}</div>
        <div className="profile-identity">
          <span className="profile-kicker">STUDENT PROFILE</span>
          <h2>{profile.name}</h2>
          <p>{profile.headline}</p>
          <div className="profile-identity-meta">
            <span>
              <GraduationCap size={14} />
              {profile.college}
            </span>
            <span>
              <MapPin size={14} />
              {profile.location}
            </span>
          </div>
        </div>
        <div className="profile-completion">
          <span>PROFILE VISIBILITY</span>
          <strong>Peer network</strong>
          <small>Visible to students on PeerPrep</small>
        </div>
      </section>

      <form className="profile-content" onSubmit={save}>
        <section className="profile-section profile-about-section">
          <div className="profile-section-heading">
            <div>
              <span className="profile-kicker">A LITTLE ABOUT YOU</span>
              <h2>Personal details.</h2>
            </div>
          </div>
          <div className="profile-fields-grid">
            <label>
              Full name
              <input
                disabled={!editing}
                value={draft.name}
                onChange={(e) => update("name", e.target.value)}
              />
            </label>
            <label>
              Headline
              <input
                disabled={!editing}
                value={draft.headline}
                onChange={(e) => update("headline", e.target.value)}
              />
            </label>
            <label>
              College / university
              <input
                disabled={!editing}
                value={draft.college}
                onChange={(e) => update("college", e.target.value)}
              />
            </label>
            <label>
              Course
              <input
                disabled={!editing}
                value={draft.course}
                onChange={(e) => update("course", e.target.value)}
              />
            </label>
            <label>
              Study year
              <input
                disabled={!editing}
                value={draft.year}
                onChange={(e) => update("year", e.target.value)}
              />
            </label>
            <label>
              Location
              <input
                disabled={!editing}
                value={draft.location}
                onChange={(e) => update("location", e.target.value)}
              />
            </label>
          </div>
          <label className="profile-about-label">
            About me
            <textarea
              disabled={!editing}
              rows={4}
              value={draft.about}
              onChange={(e) => update("about", e.target.value)}
            />
          </label>
        </section>

        <section className="profile-section">
          <div className="profile-section-heading">
            <div>
              <span className="profile-kicker">LEARNING EXCHANGE</span>
              <h2>Skills & interests.</h2>
            </div>
            <p>
              Help peers understand where you can contribute and where you'd
              like support.
            </p>
          </div>
          <div className="profile-skill-grid">
            {[
              {
                key: "strengths",
                title: "I can help with",
                description: "Your current strengths",
              },
              {
                key: "learning",
                title: "I'm learning",
                description: "Areas you're working on",
              },
              {
                key: "interests",
                title: "I'm interested in",
                description: "Topics you'd enjoy exploring",
              },
            ].map((group) => (
              <div className="profile-skill-block" key={group.key}>
                <h3>{group.title}</h3>
                <p>{group.description}</p>
                <TagList
                  items={draft[group.key]}
                  editable={editing}
                  onRemove={(item) =>
                    update(
                      group.key,
                      draft[group.key].filter((value) => value !== item),
                    )
                  }
                />
                {editing && (
                  <div className="profile-tag-entry">
                    <input
                      value={tagInputs[group.key]}
                      onChange={(e) =>
                        setTagInputs((current) => ({
                          ...current,
                          [group.key]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addTag(group.key);
                        }
                      }}
                      placeholder="Add a skill or topic"
                    />
                    <button
                      type="button"
                      onClick={() => addTag(group.key)}
                      aria-label="Add item"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="profile-section profile-preferences-section">
          <div className="profile-section-heading">
            <div>
              <span className="profile-kicker">WORKING TOGETHER</span>
              <h2>Collaboration preferences.</h2>
            </div>
          </div>
          <div className="profile-fields-grid profile-preferences-grid">
            <label>
              Usually available
              <select
                disabled={!editing}
                value={draft.availability}
                onChange={(e) => update("availability", e.target.value)}
              >
                <option>Morning</option>
                <option>Afternoons</option>
                <option>Evenings</option>
                <option>Weekends</option>
                <option>Flexible</option>
              </select>
            </label>
            <label>
              Looking for
              <select
                disabled={!editing}
                value={draft.partnerPreference}
                onChange={(e) => update("partnerPreference", e.target.value)}
              >
                <option>Preparation partners</option>
                <option>Skill exchange</option>
                <option>Both</option>
              </select>
            </label>
          </div>
        </section>
        {editing && (
          <div className="profile-form-footer">
            <span>Changes are saved to this browser.</span>
            <div>
              <button
                type="button"
                className="button button-secondary"
                onClick={cancel}
              >
                Cancel
              </button>
              <button type="submit" className="button button-primary">
                <Save size={15} /> Save profile
              </button>
            </div>
          </div>
        )}
      </form>
    </main>
  );
}
