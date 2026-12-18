const Expense = require('../models/Expense');
const Group = require('../models/Group');

const getGroups = async (req, res, next) => {
  try {
    const groups = await Group.find().sort({ createdAt: -1 });
    res.json({ groups });
  } catch (error) {
    next(error);
  }
};

const createGroup = async (req, res, next) => {
  try {
    const { name, members = [] } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Group name is required',
      });
    }

    if (!Array.isArray(members)) {
      return res.status(400).json({
        message: 'Members must be an array',
      });
    }

    const cleanMembers = members
      .map((member) => ({
        name: typeof member === 'string'
          ? member.trim()
          : String(member.name || '').trim(),
      }))
      .filter((member) => member.name);

    const group = await Group.create({
      name: name.trim(),
      members: cleanMembers,
    });

    res.status(201).json(group);
  } catch (error) {
    next(error);
  }
};

const addMember = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: 'Member name is required',
      });
    }

    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({
        message: 'Group not found',
      });
    }

    const exists = group.members.some(
      (member) => member.name.toLowerCase() === name.trim().toLowerCase()
    );

    if (exists) {
      return res.status(409).json({
        message: 'Member already exists',
      });
    }

    group.members.push({ name: name.trim() });
    await group.save();

    res.json(group);
  } catch (error) {
    next(error);
  }
};
const getGroupExpenses = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    const expenses = await Expense.find({
      groupId: group._id,
    }).sort({ createdAt: -1 });

    res.json({ expenses });
  } catch (error) {
    next(error);
  }
};

const addGroupExpense = async (req, res, next) => {
  try {
    const { title, amount, paidBy, category } = req.body;
    const group = await Group.findById(req.params.id);

    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (!title || !paidBy || !amount || Number(amount) <= 0) {
      return res.status(400).json({
        message: 'Enter a valid title, amount and payer',
      });
    }

    const payerExists = group.members.some(
      (member) => member.name.toLowerCase() === paidBy.trim().toLowerCase()
    );

    if (!payerExists) {
      return res.status(400).json({
        message: 'Payer must be a member of this group',
      });
    }

    if (group.members.length === 0) {
      return res.status(400).json({
        message: 'Add group members before creating expenses',
      });
    }

    const total = Number(amount);
    const baseShare = Math.floor((total / group.members.length) * 100) / 100;
    let remainingPaise = Math.round(total * 100) -
      baseShare * 100 * group.members.length;

    const splits = group.members.map((member) => {
      let share = baseShare;

      if (remainingPaise > 0) {
        share += 0.01;
        remainingPaise -= 1;
      }

      return {
        memberName: member.name,
        share: Number(share.toFixed(2)),
      };
    });

    const expense = await Expense.create({
      title: title.trim(),
      amount: total,
      paidBy: paidBy.trim(),
      category: category || 'Other',
      participantsCount: group.members.length,
      groupId: group._id,
      splits,
    });

    res.status(201).json(expense);
  } catch (error) {
    next(error);
  }
};
module.exports = {
  getGroups,
  createGroup,
  addMember,
  getGroupExpenses,
  addGroupExpense,
};