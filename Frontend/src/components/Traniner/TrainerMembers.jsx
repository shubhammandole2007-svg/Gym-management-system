import React, { useState, useEffect, useCallback } from "react";

import {
  FaUsers,
  FaSearch,
  FaEnvelope,
  FaPhone,
  FaEye,
  FaDumbbell,
  FaFilter,
  FaUserCircle,
  FaTimes,
} from "react-icons/fa";

import {
  getTrainerMembers,
  getTrainerMemberById,
} from "../../services/trainer/trainerMembersService";

import "./TrainerMembers.css";

const TrainerMembers = () => {
  // States
  const [members, setMembers] = useState([]);

  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    inactiveMembers: 0,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedMember, setSelectedMember] = useState(null);

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch members from API
  const fetchMembers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getTrainerMembers({
        search: search.trim(),
        status: statusFilter,
      });
      console.log("Fetch Members Response:", response);

      if (response.success) {
        setMembers(response.members || []);

        setStats(
          response.stats || {
            totalMembers: 0,
            activeMembers: 0,
            inactiveMembers: 0,
          },
        );
      }
    } catch (error) {
      console.error("Fetch Trainer Members Error:", error);

      setError(
        error.response?.data?.message ||
          "Failed to fetch members. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  // Load members whenever search or filter changes
  useEffect(() => {
    const delay = setTimeout(() => {
      fetchMembers();
    }, 300);

    return () => clearTimeout(delay);
  }, [fetchMembers]);

  // Get member image
  const getImage = (member) => member?.profileImage || member?.image || "";

  // View member details
  const handleViewMember = async (memberId) => {
    try {
      setDetailsLoading(true);

      const response = await getTrainerMemberById(memberId);

      if (response.success) {
        setSelectedMember(response.member);
      }
    } catch (error) {
      console.error("Fetch Member Details Error:", error);

      alert(error.response?.data?.message || "Failed to fetch member details.");
    } finally {
      setDetailsLoading(false);
    }
  };

  // Close modal
  const closeModal = () => {
    setSelectedMember(null);
  };

  return (
    <main className="trainer-members-page">
      {/* HEADER */}

      <div className="trainer-members-header">
        <div>
          <span className="trainer-members-label">TRAINER PANEL</span>

          <h1>
            MY <span>MEMBERS</span>
          </h1>

          <p>Manage your members and track their fitness journey.</p>
        </div>

        <div className="trainer-members-header-icon">
          <FaUsers />
        </div>
      </div>

      {/* STATISTICS */}

      <section className="trainer-member-stats">
        <div className="trainer-member-stat">
          <div className="member-stat-icon">
            <FaUsers />
          </div>

          <div>
            <h2>{stats.totalMembers}</h2>
            <p>TOTAL MEMBERS</p>
          </div>
        </div>

        <div className="trainer-member-stat">
          <div className="member-stat-icon">
            <FaDumbbell />
          </div>

          <div>
            <h2>{stats.activeMembers}</h2>
            <p>ACTIVE MEMBERS</p>
          </div>
        </div>

        <div className="trainer-member-stat">
          <div className="member-stat-icon">
            <FaUsers />
          </div>

          <div>
            <h2>{stats.inactiveMembers}</h2>
            <p>INACTIVE MEMBERS</p>
          </div>
        </div>
      </section>

      {/* SEARCH AND FILTER */}

      <section className="trainer-members-toolbar">
        <div className="member-search">
          <FaSearch />

          <input
            type="text"
            placeholder="Search members by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="member-filter">
          <FaFilter />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Members</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </section>

      {/* MEMBERS */}

      <section className="trainer-members-section">
        <div className="trainer-members-section-heading">
          <div>
            <h2>YOUR MEMBERS</h2>

            <p>{members.length} members found</p>
          </div>
        </div>

        {/* LOADING */}

        {loading ? (
          <div className="trainer-members-empty">
            <FaUsers />
            <h3>Loading Members...</h3>
            <p>Please wait while we fetch your members.</p>
          </div>
        ) : error ? (
          /* ERROR */

          <div className="trainer-members-empty">
            <FaUsers />
            <h3>Something Went Wrong</h3>
            <p>{error}</p>

            <button onClick={fetchMembers}>TRY AGAIN</button>
          </div>
        ) : members.length > 0 ? (
          /* MEMBER CARDS */

          <div className="trainer-members-grid">
            {members.map((member) => (
              <article className="trainer-member-card" key={member._id}>
                <div className="member-card-top">
                  <div className="member-avatar">
                    {getImage(member) ? (
                      <img src={getImage(member)} alt={member.fullName} />
                    ) : (
                      <FaUserCircle />
                    )}
                  </div>

                  <span
                    className={`member-status ${
                      member.membershipStatus?.toLowerCase() === "inactive"
                        ? "inactive"
                        : "active"
                    }`}
                  >
                    {member.membershipStatus || "Inactive"}
                  </span>
                </div>

                <div className="member-card-info">
                  <h3>{member.fullName}</h3>

                  <div className="member-contact">
                    <FaEnvelope />
                    <span>{member.email || "N/A"}</span>
                  </div>

                  <div className="member-contact">
                    <FaPhone />
                    <span>{member.phone || "N/A"}</span>
                  </div>

                  <div className="member-plan">
                    <FaDumbbell />
                    <span>{member.membershipPlan || "Not Assigned"}</span>
                  </div>
                </div>

                <div className="member-card-footer">
                  <button
                    onClick={() => handleViewMember(member._id)}
                    disabled={detailsLoading}
                  >
                    VIEW DETAILS <FaEye />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* EMPTY STATE */

          <div className="trainer-members-empty">
            <FaUsers />

            <h3>No Members Found</h3>

            <p>Try changing your search or filter.</p>
          </div>
        )}
      </section>

      {/* MEMBER DETAILS MODAL */}

      {selectedMember && (
        <div className="member-modal-overlay" onClick={closeModal}>
          <div className="member-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="member-modal-close"
              onClick={closeModal}
              aria-label="Close member details"
            >
              <FaTimes />
            </button>

            <div className="member-modal-profile">
              <div className="member-modal-avatar">
                {getImage(selectedMember) ? (
                  <img
                    src={getImage(selectedMember)}
                    alt={selectedMember.fullName}
                  />
                ) : (
                  <FaUserCircle />
                )}
              </div>

              <h2>{selectedMember.fullName}</h2>

              <span>MEMBER PROFILE</span>
            </div>

            <div className="member-modal-details">
              <div>
                <span>Email</span>
                <p>{selectedMember.email || "N/A"}</p>
              </div>

              <div>
                <span>Phone</span>
                <p>{selectedMember.phone || "N/A"}</p>
              </div>

              <div>
                <span>Membership</span>
                <p>{selectedMember.membershipPlan || "Not Assigned"}</p>
              </div>

              <div>
                <span>Status</span>
                <p>{selectedMember.membershipStatus || "Inactive"}</p>
              </div>

              <div>
                <span>Age</span>
                <p>{selectedMember.age || "N/A"}</p>
              </div>

              <div>
                <span>Gender</span>
                <p>{selectedMember.gender || "N/A"}</p>
              </div>

              <div>
                <span>Fitness Goal</span>
                <p>{selectedMember.fitnessGoal || "Not Specified"}</p>
              </div>

              <div>
                <span>Program</span>
                <p>{selectedMember.program || "Not Assigned"}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default TrainerMembers;
