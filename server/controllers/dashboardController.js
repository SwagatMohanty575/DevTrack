import mongoose from "mongoose";

import Project from "../models/Project.js";
import Task from "../models/Task.js";

// ==========================================
// DASHBOARD ANALYTICS
// ==========================================

export const getDashboardAnalytics = async (req, res, next) => {
  try {
    const user = req.user;
    const now = new Date();

    // ==========================================
    // 1. FIND PROJECTS ACCESSIBLE TO THE USER
    // ==========================================

    const projectFilter = {
      isArchived: false,
    };

    if (user.role === "Project Manager") {
      // Project Managers see projects they created.
      projectFilter.createdBy = user._id;
    } else if (user.role === "Developer") {
      // Developers see projects they belong to.
      projectFilter.members = user._id;
    } else if (user.role !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view dashboard analytics",
      });
    }

    const projects = await Project.find(projectFilter)
      .select("_id name status createdBy members");

    const projectIds = projects.map((project) => project._id);

    // ==========================================
    // 2. BUILD TASK FILTER BASED ON USER ROLE
    // ==========================================

    const taskFilter = {
      project: {
        $in: projectIds,
      },
    };

    if (user.role === "Developer") {
      // Developers see only tasks assigned to them.
      taskFilter.assignee = user._id;
    }

    // ==========================================
    // 3. PROJECT STATISTICS
    // ==========================================

    const projectStats = {
      total: projects.length,
      planning: 0,
      active: 0,
      onHold: 0,
      completed: 0,
    };

    for (const project of projects) {
      switch (project.status) {
        case "Planning":
          projectStats.planning++;
          break;

        case "Active":
          projectStats.active++;
          break;

        case "On Hold":
          projectStats.onHold++;
          break;

        case "Completed":
          projectStats.completed++;
          break;

        default:
          break;
      }
    }

    // ==========================================
    // 4. TASK STATISTICS
    // ==========================================

    const [
      totalTasks,
      completedTasks,
      overdueTasks,
      taskStatusResults,
      taskPriorityResults,
    ] = await Promise.all([
      Task.countDocuments(taskFilter),

      Task.countDocuments({
        ...taskFilter,
        status: "Done",
      }),

      Task.countDocuments({
        ...taskFilter,
        dueDate: {
          $lt: now,
        },
        status: {
          $ne: "Done",
        },
      }),

      Task.aggregate([
        {
          $match: taskFilter,
        },
        {
          $group: {
            _id: "$status",
            count: {
              $sum: 1,
            },
          },
        },
      ]),

      Task.aggregate([
        {
          $match: taskFilter,
        },
        {
          $group: {
            _id: "$priority",
            count: {
              $sum: 1,
            },
          },
        },
      ]),
    ]);

    // ==========================================
    // 5. TASK STATUS DISTRIBUTION
    // ==========================================

    const taskDistribution = {
      Backlog: 0,
      "To Do": 0,
      "In Progress": 0,
      "In Review": 0,
      Done: 0,
    };

    for (const item of taskStatusResults) {
      if (Object.prototype.hasOwnProperty.call(taskDistribution, item._id)) {
        taskDistribution[item._id] = item.count;
      }
    }

    // ==========================================
    // 6. TASK PRIORITY DISTRIBUTION
    // ==========================================

    const priorityDistribution = {
      Low: 0,
      Medium: 0,
      High: 0,
      Critical: 0,
    };

    for (const item of taskPriorityResults) {
      if (
        Object.prototype.hasOwnProperty.call(
          priorityDistribution,
          item._id
        )
      ) {
        priorityDistribution[item._id] = item.count;
      }
    }

    // ==========================================
    // 7. COMPLETION RATE
    // ==========================================

    const completionRate =
      totalTasks === 0
        ? 0
        : Number(((completedTasks / totalTasks) * 100).toFixed(2));

    // ==========================================
    // 8. TEAM WORKLOAD
    // ==========================================

    const workloadMatch = {
      ...taskFilter,
      assignee: {
        $ne: null,
      },
    };

    const teamWorkload = await Task.aggregate([
      {
        $match: workloadMatch,
      },
      {
        $group: {
          _id: "$assignee",

          totalTasks: {
            $sum: 1,
          },

          completedTasks: {
            $sum: {
              $cond: [
                {
                  $eq: ["$status", "Done"],
                },
                1,
                0,
              ],
            },
          },

          inProgressTasks: {
            $sum: {
              $cond: [
                {
                  $eq: ["$status", "In Progress"],
                },
                1,
                0,
              ],
            },
          },

          overdueTasks: {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $lt: ["$dueDate", now],
                    },
                    {
                      $ne: ["$status", "Done"],
                    },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "developer",
        },
      },
      {
        $unwind: {
          path: "$developer",
          preserveNullAndEmptyArrays: false,
        },
      },
      {
        $project: {
          _id: 0,
          developerId: "$developer._id",
          developerName: "$developer.name",
          developerEmail: "$developer.email",
          totalTasks: 1,
          completedTasks: 1,
          inProgressTasks: 1,
          overdueTasks: 1,
          pendingTasks: {
            $subtract: [
              "$totalTasks",
              "$completedTasks",
            ],
          },
        },
      },
      {
        $sort: {
          totalTasks: -1,
        },
      },
    ]);

    // ==========================================
    // 9. UNASSIGNED TASKS
    // ==========================================

    const unassignedTasks = await Task.countDocuments({
      ...taskFilter,
      assignee: null,
    });

    // ==========================================
    // 10. RESPONSE
    // ==========================================

    return res.status(200).json({
      success: true,
      message: "Dashboard analytics fetched successfully",

      dashboard: {
        user: {
          id: user._id,
          name: user.name,
          role: user.role,
        },

        projects: projectStats,

        tasks: {
          total: totalTasks,
          completed: completedTasks,
          pending: totalTasks - completedTasks,
          overdue: overdueTasks,
          unassigned: unassignedTasks,
          completionRate,
        },

        taskDistribution,

        priorityDistribution,

        teamWorkload,
      },
    });
  } catch (error) {
    next(error);
  }
};