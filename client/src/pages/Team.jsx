
import { useEffect, useState } from "react";
import {
  Mail,
  Shield,
  UserRound,
  RefreshCw,
  FolderKanban,
} from "lucide-react";

import apiRequest from "../services/api";

export default function Team() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTeam = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiRequest("/projects");
      const projects = response.projects || [];

      const membersMap = new Map();

      projects.forEach((project) => {
        const projectUsers = [
          project.createdBy,
          ...(project.members || []),
        ];

        projectUsers.forEach((member) => {
          if (!member?._id) return;

          const existingMember = membersMap.get(member._id);

          if (existingMember) {
            existingMember.projectCount += 1;
          } else {
            membersMap.set(member._id, {
              ...member,
              projectCount: 1,
            });
          }
        });
      });

      setTeam(
        Array.from(membersMap.values()).sort((a, b) =>
          a.name.localeCompare(b.name)
        )
      );
    } catch (err) {
      setError(err.message || "Unable to load team members.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  const getInitials = (name) => {
    if (!name) return "U";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  if (loading) {
    return (
      <div className="page-loading">
        <RefreshCw size={22} className="loading-icon" />
        <p>Loading team members...</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Team Members</h1>
          <p>People working across your projects.</p>
        </div>
      </div>

      {error && (
        <div className="login-error">
          {error}
          <button onClick={fetchTeam}>Retry</button>
        </div>
      )}

      {!error && team.length === 0 ? (
        <div className="empty-state">
          <UserRound size={42} />
          <h3>No team members found</h3>
          <p>
            Users associated with your accessible projects will appear here.
          </p>
        </div>
      ) : (
        <div className="team-grid">
          {team.map((member) => (
            <article className="team-card" key={member._id}>
              <div className="team-avatar">
                {getInitials(member.name)}
              </div>

              <h3>{member.name}</h3>

              <p>
                <Mail size={15} />
                {member.email}
              </p>

              <div className="team-role">
                <Shield size={15} />
                {member.role}
              </div>

              <div className="team-project-count">
                <FolderKanban size={15} />
                {member.projectCount}{" "}
                {member.projectCount === 1 ? "project" : "projects"}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
